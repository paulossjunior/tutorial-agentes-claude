"""Monta a equipe no Multica: nove agentes, um fluxo de trabalho e um projeto.

python3 equipe_multica.py ID-DO-RUNTIME SEU-EMAIL https://github.com/SEU-USUARIO/mural

Pode rodar de novo: o que já existe é reaproveitado, e as instruções são atualizadas.
"""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

PAPEIS = Path(__file__).resolve().parent / "papeis"
NOME = "Equipe de agentes"

GERAL = """Leia a tarefa e todos os comentários. Trabalhe no repositório do projeto, na branch equipe/ID,
onde ID é o identificador desta tarefa. Crie a branch a partir da main se ela não existir.
Para enviar a branch, use o login do GitHub que o Multica entrega a você:
git -c credential.https://github.com.helper= -c credential.https://github.com.helper="!${MULTICA_GH_PATH:-gh} auth git-credential" push -u origin equipe/ID
Publique a sua entrega em um comentário. Uma devolução vai com a lista de problemas.
Se a tarefa já voltou três vezes para Desenvolvimento, mova para Bloqueado e explique o que falta."""

COPIA = """Para testar, suba uma cópia com PORTA livre e BANCO em uma pasta temporária, só em 127.0.0.1.
Encerre a cópia no fim. Não mude o código."""

# (chave, coluna, papel, próxima, volta, instruções). Sem papel, a etapa é sua.
ETAPAS = [
    ("historias", "Histórias", "po", "analise", "", ""),
    ("analise", "Análise", "analista", "arquitetura", "historias", ""),
    ("arquitetura", "Arquitetura", "arquiteto", "aprovacao", "analise", "Leia o CLAUDE.md do repositório."),
    ("aprovacao", "Aprovação do plano", None, "desenvolvimento", "historias", ""),
    ("desenvolvimento", "Desenvolvimento", "desenvolvedor", "casos_de_uso", "arquitetura",
     "Rode python3 -m unittest. Só avance com os testes passando e a branch enviada ao GitHub."),
    ("casos_de_uso", "Casos de uso", "tester", "penetracao", "desenvolvimento", COPIA),
    ("penetracao", "Penetração", "pentester", "documentacao", "desenvolvimento", COPIA),
    ("documentacao", "Documentação", "documentador", "aceite", "desenvolvimento",
     "Grave o README.md e docs/registros/DATA-ID.md. Abra o pull request para a main, ou atualize o que já existe. "
     "Não faça merge."),
    ("aceite", "Aceite", None, "implantacao", "desenvolvimento", ""),
    ("implantacao", "Implantação", "devops-deploy", "done", "desenvolvimento",
     "Confirme que o pull request recebeu merge. Dê o parecer e, se aprovar, rode "
     "python3 ~/equipe/comum.py implantar. Comente a saída. Não troque a versão de outro jeito."),
    ("monitoramento", "Monitoramento", "devops-monitoramento", "done", "",
     "Esta tarefa não tem branch: ignore a orientação sobre ela. Não mude o código. Abra a issue no GitHub "
     "com gh issue create, a etiqueta manutencao e, na última linha, <!-- MARCA -->, trocando MARCA pelo texto da "
     "seção Marca. Comente o link aqui."),
]


def multica(*comando):
    """Roda o programa do Multica e devolve o JSON da resposta."""
    r = subprocess.run(["multica", *comando, "--output", "json"], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"Falhou: multica {' '.join(comando[:3])}\n{r.stderr.strip()}")
    return json.loads(r.stdout)


def achar(lista, campo, valor):
    return next((x for x in lista if x[campo] == valor), None)


def montar(runtime, email, repositorio):
    agentes, ids = multica("agent", "list"), {}
    for _, coluna, papel, *_ in ETAPAS:
        if not papel:
            continue
        arquivo = PAPEIS / f"{papel}.md"
        nome = arquivo.read_text(encoding="utf-8").splitlines()[0].lstrip("# ")
        regras = ["--instructions-file", str(arquivo)]
        if existe := achar(agentes, "name", nome):
            ids[papel] = multica("agent", "update", existe["id"], *regras)["id"]
        else:
            ids[papel] = multica("agent", "create", "--name", nome, "--runtime-id", runtime,
                                 "--max-concurrent-tasks", "1", *regras)["id"]
        print(f"{nome}: pronto")

    status = multica("issue-status", "list")
    for chave, coluna, *_ in ETAPAS:
        if not achar(status, "key", chave):
            multica("issue-status", "create", "--key", chave, "--name", coluna, "--category", "started",
                    "--color", "#0f6cbd")

    passos = [{"status_key": "todo"}]
    for chave, _, papel, proxima, volta, extra in ETAPAS:
        geral = GERAL if papel else ""
        passos.append({"status_key": chave, "next_status_key": proxima, "back_status_key": volta,
                       "handler": {"type": "agent", "id": ids[papel]} if papel else {"type": "project_lead"},
                       "instructions": f"{geral}\n\n{extra}".strip()})
    passos += [{"status_key": "blocked"}, {"status_key": "done"}, {"status_key": "cancelled"}]
    with tempfile.NamedTemporaryFile("w", suffix=".json", encoding="utf-8") as arquivo:
        json.dump(passos, arquivo, ensure_ascii=False)
        arquivo.flush()
        fluxo = achar(multica("workflow", "list"), "name", NOME)
        acao = ["update", fluxo["id"]] if fluxo else ["create", "--name", NOME]
        multica("workflow", *acao, "--steps-file", arquivo.name)
    print(f"Fluxo com {len(ETAPAS)} etapas: pronto")

    projeto = achar(multica("project", "list"), "title", "Mural") or multica(
        "project", "create", "--title", "Mural", "--workflow", NOME, "--lead", email, "--repo", repositorio)
    print(f"ID do projeto: {projeto['id']}")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    montar(*sys.argv[1:])
