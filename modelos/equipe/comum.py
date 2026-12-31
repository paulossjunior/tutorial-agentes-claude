"""O que não depende do framework: papéis, arquivos, testes, GitHub, implantação e vigia.

Aqui nada é decidido por um modelo. O programa confere; os agentes escrevem e interpretam.
Usa só a biblioteca padrão.
"""

import contextlib
import hashlib
import http.client
import io
import json
import os
import shlex
import socket
import subprocess
import sys
import tarfile
import tempfile
import time
from datetime import date
from pathlib import Path
from types import SimpleNamespace

AQUI = Path(__file__).resolve().parent
PROJETO = Path(os.environ.get("PROJETO", AQUI / "mural"))
NO_AR = Path(os.environ.get("NO_AR", Path.home() / "mural-no-ar"))
PORTA_NO_AR = int(os.environ.get("PORTA_NO_AR", "8090"))
REINICIAR = os.environ.get("REINICIAR", "systemctl --user restart mural")
PERMITIDOS = {"app.py", "test_app.py"}
RODADAS = 3


# Papéis e textos

def papel(nome):
    """Lê papeis/NOME.md: a primeira linha é o cargo, e o parágrafo seguinte, a missão."""
    texto = (AQUI / "papeis" / f"{nome}.md").read_text(encoding="utf-8")
    cargo, missao, regras = texto.split("\n\n", 2)
    return SimpleNamespace(cargo=cargo.lstrip("# "), missao=missao, regras=regras, texto=texto)


def entrada(**partes):
    """Monta a mensagem do agente. Cada parte vira uma seção; as vazias ficam de fora."""
    return "\n\n".join(f"## {k.replace('_', ' ').capitalize()}\n{v}" for k, v in partes.items() if v)


def contrato():
    return (PROJETO / "CLAUDE.md").read_text(encoding="utf-8")


def codigo_atual():
    achados = [PROJETO / nome for nome in sorted(PERMITIDOS) if (PROJETO / nome).exists()]
    return "\n\n".join(f"### {a.name}\n{a.read_text(encoding='utf-8')}" for a in achados)


# Git e GitHub

def rodar(*comando, pasta=None, **opcoes):
    r = subprocess.run(comando, cwd=pasta or PROJETO, capture_output=True, text=True, **opcoes)
    if r.returncode:
        raise SystemExit(f"Falhou: {shlex.join(comando[:4])}\n{r.stderr.strip()}")
    return r.stdout.strip()


def receber(numero):
    """Prepara a branch da issue e devolve o pedido, com os comentários que você fez."""
    if rodar("git", "status", "--porcelain"):
        raise SystemExit(f"Há mudanças sem commit em {PROJETO}. Guarde ou descarte antes.")
    branch = f"equipe/issue-{numero}"
    rodar("git", "fetch", "--quiet", "--prune", "origin")
    existe = rodar("git", "branch", "--remotes", "--list", f"origin/{branch}")
    rodar("git", "switch", "--quiet", "--force-create", branch, f"origin/{branch}" if existe else "origin/main")
    eu = rodar("gh", "api", "user", "--jq", ".login")
    issue = json.loads(rodar("gh", "issue", "view", str(numero), "--json", "title,body,comments"))
    pedido = [issue["title"], issue["body"], *(c["body"] for c in issue["comments"] if c["author"]["login"] == eu
                                               and not c["body"].startswith("Agente:"))]  # estes são da equipe
    if pr := pull_request(branch):
        revisoes = json.loads(rodar("gh", "pr", "view", str(pr), "--json", "comments,reviews"))
        linhas = json.loads(rodar("gh", "api", f"repos/{{owner}}/{{repo}}/pulls/{pr}/comments"))
        pedido += ["Comentários da revisão:"]
        pedido += [c["body"] for c in revisoes["comments"] + revisoes["reviews"]
                   if c["body"] and c["author"]["login"] == eu]
        pedido += [f"{c['path']}: {c['body']}" for c in linhas if c["user"]["login"] == eu]
    return "\n\n".join(pedido)


def pull_request(branch):
    achados = json.loads(rodar("gh", "pr", "list", "--head", branch, "--state", "open", "--json", "number"))
    return achados[0]["number"] if achados else None


def publicar(numero, readme, registro, plano):
    """Guarda os documentos, envia a branch e abre o pull request. Uma pessoa decide o merge."""
    branch = f"equipe/issue-{numero}"
    registros = PROJETO / "docs" / "registros"
    registros.mkdir(parents=True, exist_ok=True)
    arquivo = next(iter(registros.glob(f"*-issue-{numero}.md")), registros / f"{date.today()}-issue-{numero}.md")
    arquivo.write_text(f"{registro}\n\n---\n\n{plano}\n", encoding="utf-8")
    (PROJETO / "README.md").write_text(readme + "\n", encoding="utf-8")
    rodar("git", "add", "README.md", "docs/registros", *sorted(PERMITIDOS))
    if not rodar("git", "diff", "--cached", "--name-only"):
        return "A equipe terminou sem mudar nenhum arquivo. Diga na issue o que falta."
    rodar("git", "commit", "--quiet", "--message", f"Issue {numero}: entrega da equipe de agentes")
    rodar("git", "push", "--quiet", "--set-upstream", "origin", branch)
    if pr := pull_request(branch):
        return f"Pull request {pr} atualizado."
    return rodar("gh", "pr", "create", "--base", "main", "--head", branch,
                 "--title", f"Issue {numero}: entrega da equipe de agentes",
                 "--body", f"Closes #{numero}\n\nPlano, decisões e testes: `{arquivo.relative_to(PROJETO)}`")


# Código gerado: gravar, testar e subir uma cópia

def gravar(codigo):
    """Só aceita os arquivos do contrato. O modelo não escolhe onde escrever."""
    for arquivo in codigo.arquivos:
        if arquivo.caminho not in PERMITIDOS:
            raise ValueError(f"Arquivo fora do contrato: {arquivo.caminho}")
        (PROJETO / arquivo.caminho).write_text(arquivo.conteudo, encoding="utf-8")


def ambiente(temporaria, porta=0):
    """Ambiente sem as suas chaves, para o código gerado."""
    return {"PATH": os.environ["PATH"], "HOME": temporaria, "PORTA": str(porta),
            "BANCO": f"{temporaria}/teste.db", "PYTHONDONTWRITEBYTECODE": "1"}


def testar(pasta=None):
    """Roda os testes do projeto. Devolve se passaram e o fim da saída."""
    with tempfile.TemporaryDirectory() as temporaria:
        try:
            r = subprocess.run([sys.executable, "-m", "unittest"], cwd=pasta or PROJETO,
                               env=ambiente(temporaria), capture_output=True, text=True, timeout=120)
        except subprocess.TimeoutExpired:
            return False, "Os testes passaram de 120 segundos."
    saida = (r.stdout + r.stderr)[-4000:]
    return r.returncode == 0 and "Ran 0 tests" not in saida, saida


def buscar(porta, metodo, caminho, corpo="", tipo="application/x-www-form-urlencoded", cookie=""):
    cabecalhos = {**({"Content-Type": tipo} if corpo else {}), **({"Cookie": cookie} if cookie else {})}
    conexao = http.client.HTTPConnection("127.0.0.1", porta, timeout=5)
    try:
        conexao.request(metodo, caminho, corpo.encode() or None, cabecalhos)
        r = conexao.getresponse()
        return r.status, dict(r.getheaders()), r.read(3000).decode("utf-8", "replace")
    finally:
        conexao.close()


def saudavel(porta, tentativas=20):
    for _ in range(tentativas):
        with contextlib.suppress(OSError, http.client.HTTPException):
            if buscar(porta, "GET", "/saude")[0] == 200:
                return True
        time.sleep(0.25)
    return False


@contextlib.contextmanager
def copia_de_teste(limite=30):
    """Sobe uma cópia com banco vazio e entrega a única função que os testers usam."""
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        porta = s.getsockname()[1]
    with tempfile.TemporaryDirectory() as temporaria:
        processo = subprocess.Popen([sys.executable, "app.py"], cwd=PROJETO, env=ambiente(temporaria, porta),
                                    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        feitas = 0

        def requisitar(metodo: str, caminho: str, corpo: str = "", cookie: str = "") -> str:
            """Envia uma requisição à cópia de teste. O caminho começa com /. O corpo é um formulário.

            Nada fica guardado entre as requisições. Para agir como o mesmo navegador, repita em cookie
            o nome=valor que veio em Set-Cookie. Para agir como outro, deixe vazio.
            """
            nonlocal feitas
            feitas += 1
            if feitas > limite:
                return "Limite de requisições atingido. Conclua com o que você já tem."
            if not caminho.startswith("/"):
                return "O caminho precisa começar com /."
            try:
                status, cabecalhos, texto = buscar(porta, metodo.upper(), caminho, corpo, cookie=cookie)
            except (OSError, ValueError, http.client.HTTPException) as erro:
                return f"Sem resposta: {type(erro).__name__}"
            requisitar.respostas += caminho.split("?")[0] != "/saude"  # ver se está ligada não é testar
            return f"{status}\n{json.dumps(cabecalhos, ensure_ascii=False)}\n\n{texto}"

        requisitar.respostas = 0
        try:
            yield requisitar if saudavel(porta) else None
        finally:
            processo.kill()
            processo.wait()


SEM_TESTE = """

Atenção: o seu parecer anterior foi recusado, porque nenhuma requisição testou o sistema. Abrir /saude não conta.
Chame a ferramenta requisitar agora, leia as respostas e só então escreva o parecer."""


def pedir_parecer(pedir, mensagem, requisitar):
    """Só aceita o parecer de quem usou a cópia. Se ninguém testou, avisa, pede mais uma vez e depois reprova."""
    for aviso in ("", SEM_TESTE):
        parecer = pedir(mensagem + aviso)
        if requisitar.respostas:
            return parecer
        print("O parecer veio sem nenhum teste.")
    parecer.aprovado = False
    parecer.problemas = ["Ninguém testou a cópia: o parecer veio sem nenhuma requisição, fora /saude. O código pode estar certo."]
    parecer.relatorio = "Parecer recusado pelo programa: nenhuma requisição testou o sistema."
    return parecer


# No ar: implantar e vigiar

def trocar(versao):
    provisorio = NO_AR / "proxima"
    provisorio.unlink(missing_ok=True)
    provisorio.symlink_to(Path("versoes") / versao)
    provisorio.replace(NO_AR / "atual")
    sessao = {"XDG_RUNTIME_DIR": f"/run/user/{os.getuid()}", **os.environ}  # systemctl --user precisa dela
    subprocess.run(shlex.split(REINICIAR), env=sessao, check=False)
    time.sleep(1)
    return saudavel(PORTA_NO_AR)


def versao_no_ar():
    atual = NO_AR / "atual"
    return os.readlink(atual).rsplit("/", 1)[-1] if atual.is_symlink() else ""


def implantar(avaliar=None):
    """Publica a branch main. Se a versão nova não responder, volta para a anterior."""
    rodar("git", "fetch", "--quiet", "origin", "main")
    nova, antes = rodar("git", "rev-parse", "origin/main"), versao_no_ar()
    if nova == antes:
        return "A main já está no ar."
    destino = NO_AR / "versoes" / nova
    destino.mkdir(parents=True, exist_ok=True)
    pacote = subprocess.run(["git", "archive", nova], cwd=PROJETO, capture_output=True, check=True).stdout
    tarfile.open(fileobj=io.BytesIO(pacote)).extractall(destino, filter="data")
    passou, saida = testar(destino)
    if not passou:
        raise SystemExit(f"Os testes falharam. Nada foi ao ar.\n{saida}")
    if avaliar:
        diferenca = rodar("git", "diff", antes, nova, "--", *sorted(PERMITIDOS)) if antes else "Primeira versão."
        parecer = avaliar(entrada(diferenca=diferenca[:60000], testes=saida))
        print(parecer.relatorio, *parecer.problemas, sep="\n- ")
        if not parecer.aprovado:
            raise SystemExit("O DevOps reprovou. Nada foi ao ar.")
        if input("\nPôr no ar? Escreva sim: ").strip().lower() != "sim":
            raise SystemExit("Nada foi ao ar.")
    if trocar(nova):
        return f"No ar: {nova[:7]}"
    if antes and trocar(antes):
        raise SystemExit(f"{nova[:7]} não respondeu. A versão {antes[:7]} voltou ao ar.")
    raise SystemExit(f"{nova[:7]} não respondeu, e não há versão anterior funcionando.")


def verificar():
    """Procura uma falha sem usar modelo. Devolve a falha, ou None, e até onde leu o registro."""
    responde = saudavel(PORTA_NO_AR, tentativas=12)
    erros, lido = ultimos_erros()
    if not responde:
        return {"falha": "O mural não responde", "evidencia": erros}, lido
    if erros:
        return {"falha": f"Erro no mural: {erros.splitlines()[-1].split(':')[0]}", "evidencia": erros}, lido
    return None, lido


def ultimos_erros():
    """O último traceback desde a verificação anterior, sem as linhas de acesso."""
    registro, marca = NO_AR / "erros.log", NO_AR / ".lido"
    if not registro.exists():
        return "", 0
    inicio, fim = int(marca.read_text()) if marca.exists() else 0, registro.stat().st_size
    with registro.open("rb") as f:
        f.seek(inicio if inicio <= fim else 0)
        linhas = f.read().decode("utf-8", "replace").splitlines()
    partidas = [i for i, linha in enumerate(linhas) if linha.startswith("Traceback ")]
    if not partidas:
        return "", fim
    bloco = linhas[partidas[-1]:]
    ultima = next((i for i, linha in enumerate(bloco[1:], 1) if not linha.startswith(" ")), len(bloco) - 1)
    return "\n".join(bloco[:ultima + 1][-40:]), fim


def falha_nova():
    """Devolve a falha que ainda não virou chamado, ou None e o motivo."""
    achado, lido = verificar()
    if not achado:
        (NO_AR / ".lido").write_text(str(lido))
        return None, "Tudo certo."
    marca = f"falha-{hashlib.sha256(achado['falha'].encode()).hexdigest()[:12]}"
    abertas = json.loads(rodar("gh", "issue", "list", "--label", "manutencao", "--state", "open",
                               "--limit", "200", "--json", "number,body"))
    if repetida := next((i["number"] for i in abertas if marca in i["body"]), None):
        (NO_AR / ".lido").write_text(str(lido))
        return None, f"Falha já registrada na issue {repetida}."
    aviso = NO_AR / f".{marca}"
    if aviso.exists() and time.time() - aviso.stat().st_mtime < 3600:
        return None, "Falha avisada há menos de uma hora."
    aviso.touch()  # antes do modelo: uma falha que persiste não gera um custo a cada verificação
    return {**achado, "marca": marca, "versao_no_ar": versao_no_ar()}, ""


def monitorar(diagnosticar):
    """Só chama o agente quando há falha nova. Abre uma issue com a etiqueta manutencao."""
    falha, motivo = falha_nova()
    if not falha:
        return motivo
    chamado = diagnosticar(entrada(**falha, codigo=codigo_no_ar()))
    return rodar("gh", "issue", "create", "--label", "manutencao", "--title", chamado.titulo, "--body",
                 f"Gravidade: {chamado.gravidade}\n\n{chamado.descricao}\n\n<!-- {falha['marca']} -->")


def codigo_no_ar():
    arquivo = NO_AR / "atual" / "app.py"
    return arquivo.read_text(encoding="utf-8") if arquivo.exists() else ""


def vigiar(projeto):
    """Versão para o Multica: a tarefa criada aciona o agente da etapa Monitoramento."""
    falha, motivo = falha_nova()
    if not falha:
        return motivo
    rodar("multica", "issue", "create", "--project", projeto, "--status", "monitoramento",
          "--title", falha["falha"], "--description", entrada(**falha), pasta=AQUI)
    return "Tarefa criada no Multica."


if __name__ == "__main__":
    match sys.argv[1:]:
        case ["implantar"]:
            print(implantar())
        case ["testar"]:
            passou, saida = testar(Path.cwd())
            sys.exit(print(saida) or not passou)
        case ["vigiar", projeto]:
            print(vigiar(projeto))
        case _:
            sys.exit("Uso: comum.py implantar | testar | vigiar ID-DO-PROJETO")
