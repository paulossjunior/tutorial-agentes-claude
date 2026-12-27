# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["opentelemetry-proto==1.46.2"]
# ///
"""Simula o LangSmith: sem conta, sem chave e sem custo.

uv run simular.py langchain
uv run simular.py crewai
uv run simular.py ptc          o ptc.py, com PTC e sem PTC
uv run simular.py comparar     chamada direta, Code Mode e PTC, com o comparar.py
uv run --env-file .env simular.py langchain --enviar    os rastros vão para o destino que está no seu .env

Com --sem-erro, pula o erro de propósito. Com --mcp, roda só o agente que usa o servidor MCP do mural.
Com --codigo, faz a mesma pergunta ao mural de dois jeitos: chamando a ferramenta e em Code Mode.

Roda os programas do curso, sem mudar nada neles. No lugar da API da Anthropic entra um modelo de mentira,
com respostas prontas. No lugar do LangSmith entra um receptor que guarda o que chegou. Os dois são este
arquivo, e só atendem dentro deste computador. O resultado fica em simulacao-NOME.html.
"""

import email
import gzip
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from opentelemetry.proto.collector.trace.v1.trace_service_pb2 import ExportTraceServiceRequest

AQUI = Path(__file__).resolve().parent
PROVAS = [  # título, papel e modelo de cada prova
    ("O Product Owner escreve as histórias", "po", "claude-de-mentira"),
    ("O tester usa uma ferramenta", "tester", "claude-de-mentira"),
    ("Um erro de propósito", "po", "claude-nao-existe"),
    # Com --mcp, só esta:
    ("O agente usa o servidor MCP", "mural", "claude-de-mentira"),
    # Com --codigo, estas duas. O papel é o arquivo do servidor:
    ("Chamando a ferramenta", "mural_mcp.py", "claude-de-mentira"),
    ("Em Code Mode", "mural_codigo.py", "claude-de-mentira"),
]
PERGUNTA = "Quantos recados do mural falam de reunião?"
PROGRAMA = """r = await call_tool("listar_recados", {})
return sum("reunião" in recado for recado in r["result"])"""
PROGRAMA_PESSOAS = """import asyncio, json
pessoas = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gabriela", "Hugo"]
listas = await asyncio.gather(*[recados_de({"pessoa": p}) for p in pessoas])
contas = {}
for pessoa, lista in zip(pessoas, listas):
    contas[pessoa] = sum("reunião" in recado for recado in json.loads(lista))
print(contas)"""
PROGRAMA_PTC = """import json
recados = json.loads(await listar_recados({}))
print(sum("reunião" in recado for recado in recados))"""
PEDIDOS_AO_MURAL = [("listar_recados", {}), ("publicar_recado", {"texto": ""}),
                    ("publicar_recado", {"texto": "Boas-vindas ao curso!"})]
PEDIDOS_DO_TESTER = [  # o que o modelo de mentira manda o tester fazer, na ordem
    {"metodo": "GET", "caminho": "/", "corpo": ""},
    {"metodo": "POST", "caminho": "/", "corpo": "texto=Bom+dia"},
    {"metodo": "POST", "caminho": "/", "corpo": "texto="},
]
trechos, trava, atual = {}, threading.Lock(), {"prova": ""}


# O modelo de mentira

def responder(pedido):
    """Devolve os blocos da resposta, no formato da API da Anthropic."""
    if any(f["name"] == "recados_de" for f in pedido.get("tools", [])):
        return quem_mais(pedido)
    if PERGUNTA in json.dumps(pedido["messages"], ensure_ascii=False):
        return contar(pedido)
    if any(f["name"].endswith("publicar_recado") for f in pedido.get("tools", [])):
        feitos = sum(b["type"] == "tool_result" for m in pedido["messages"] if isinstance(m["content"], list) for b in m["content"])
        if feitos == len(PEDIDOS_AO_MURAL):
            return [{"type": "text", "text": "O mural recusou o texto vazio. Publiquei o recado de boas-vindas."}]
        nome, dados = PEDIDOS_AO_MURAL[feitos]  # cada ferramenta acrescenta o seu prefixo ao nome
        nome = next(f["name"] for f in pedido["tools"] if f["name"].endswith(nome))
        return [{"type": "tool_use", "id": f"toolu_{feitos}", "name": nome, "input": dados}]
    if not any(f["name"] == "requisitar" for f in pedido.get("tools", [])):
        return [{"type": "text", "text": (AQUI / "exemplos" / "po.md").read_text(encoding="utf-8")}]
    voltas = [b for m in pedido["messages"] if isinstance(m["content"], list)
              for b in m["content"] if b["type"] == "tool_result"]
    if len(voltas) < len(PEDIDOS_DO_TESTER):
        return [{"type": "tool_use", "id": f"toolu_{len(voltas)}", "name": "requisitar",
                 "input": PEDIDOS_DO_TESTER[len(voltas)]}]
    codigos = [re.search(r"\b\d{3}\b", json.dumps(v["content"])).group() for v in voltas]
    linhas = [f"- {p['metodo']} / {p['corpo']}: voltou {c}" for p, c in zip(PEDIDOS_DO_TESTER, codigos)]
    passou = codigos == ["200", "303", "400"]
    parecer = {"relatorio": "\n".join(linhas), "problemas": [] if passou else ["Resposta inesperada"], "aprovado": passou}
    formato = next((f["name"] for f in pedido["tools"] if f["name"] != "requisitar"), None)
    if formato:
        return [{"type": "tool_use", "id": "toolu_fim", "name": formato, "input": parecer}]
    return [{"type": "text", "text": json.dumps(parecer, ensure_ascii=False)}]


def contar(pedido):
    """Responde à PERGUNTA com as ferramentas que o servidor ofereceu."""
    if any(f["name"] == "code_execution" for f in pedido["tools"]):
        return contar_com_ptc(pedido)
    voltas = [b for m in pedido["messages"] if isinstance(m["content"], list) for b in m["content"] if b["type"] == "tool_result"]
    passos = [("listar_recados", {})]
    if any(f["name"].endswith("execute") for f in pedido["tools"]):
        passos = [("execute", {"code": PROGRAMA})]
    if len(voltas) < len(passos):
        nome, dados = passos[len(voltas)]
        nome = next(f["name"] for f in pedido["tools"] if f["name"].endswith(nome))
        return [{"type": "tool_use", "id": f"toolu_{len(voltas)}", "name": nome, "input": dados}]
    volta = json.dumps(voltas[-1]["content"], ensure_ascii=False)
    total = re.search(r"\d+", volta).group() if passos[0][0] == "execute" else volta.count("reunião")
    return [{"type": "text", "text": f"{total} recados falam de reunião."}]


def quem_mais(pedido):
    """Responde à pergunta do ptc.py. Com PTC, quem pede as listas é o programa; sem PTC, o modelo."""
    ptc = any(f["name"] == "code_execution" for f in pedido["tools"])
    pessoas = pedido["tools"][0]["input_schema"]["properties"]["pessoa"]["enum"]
    ultima = pedido["messages"][-1]["content"]
    if isinstance(ultima, str):
        quem = {"type": "code_execution_20260120", "tool_id": "srvtoolu_0"} if ptc else {"type": "direct"}
        programa = [{"type": "server_tool_use", "id": "srvtoolu_0", "name": "code_execution",
                     "input": {"code": PROGRAMA_PESSOAS}, "caller": {"type": "direct"}}] if ptc else []
        return programa + [{"type": "tool_use", "id": f"toolu_{i}", "name": "recados_de", "input": {"pessoa": p}, "caller": quem}
                           for i, p in enumerate(pessoas)]
    contas = {p: sum("reunião" in recado for recado in json.loads(b["content"])) for p, b in zip(pessoas, ultima)}
    primeiro = max(contas, key=contas.get)
    saida = [{"type": "code_execution_tool_result", "tool_use_id": "srvtoolu_0", "content": {
        "type": "code_execution_result", "stdout": f"{contas}\n", "stderr": "", "return_code": 0, "content": []}}] if ptc else []
    return saida + [{"type": "text", "text": f"{primeiro}, com {contas[primeiro]} recados sobre reunião."}]


def contar_com_ptc(pedido):
    """Imita o ambiente da Anthropic: o programa para no meio, espera a ferramenta e só devolve o que imprimiu."""
    ultima = pedido["messages"][-1]["content"]
    if isinstance(ultima, str):
        return [{"type": "server_tool_use", "id": "srvtoolu_0", "name": "code_execution", "input": {"code": PROGRAMA_PTC},
                 "caller": {"type": "direct"}},
                {"type": "tool_use", "id": "toolu_0", "name": "listar_recados", "input": {},
                 "caller": {"type": "code_execution_20260120", "tool_id": "srvtoolu_0"}}]
    total = sum("reunião" in recado for recado in json.loads(ultima[0]["content"]))
    return [{"type": "code_execution_tool_result", "tool_use_id": "srvtoolu_0", "content": {
                "type": "code_execution_result", "stdout": f"{total}\n", "stderr": "", "return_code": 0, "content": []}},
            {"type": "text", "text": f"{total} recados falam de reunião."}]


# O LangSmith de mentira

def anotar(chave, **dados):
    with trava:
        trechos.setdefault(chave, {"id": chave, "prova": atual["prova"]}).update({k: v for k, v in dados.items() if v is not None})


def segundos(texto):
    return datetime.fromisoformat(texto.replace("Z", "+00:00")).timestamp() if texto else None


def receber_langchain(corpo, tipo):
    """O LangChain envia cada trecho em partes: post.ID abre, patch.ID fecha, e .inputs e .outputs são os textos."""
    mensagem = email.message_from_bytes(b"Content-Type: " + tipo.encode() + b"\r\n\r\n" + corpo)
    for parte in mensagem.get_payload():
        nome = parte.get_param("name", header="content-disposition")
        operacao, chave, *campo = nome.split(".")
        if operacao not in ("post", "patch"):
            continue
        dados = json.loads(parte.get_payload(decode=True))
        if campo:
            anotar(chave, **{{"inputs": "entrada", "outputs": "saida", "error": "erro"}.get(campo[0], campo[0]): dados})
        else:
            anotar(chave, pai=dados.get("parent_run_id"), nome=dados.get("name"), tipo=dados.get("run_type"),
                   inicio=segundos(dados.get("start_time")), fim=segundos(dados.get("end_time")),
                   erro=dados.get("error"))


def receber_opentelemetry(corpo):
    """O rastro.py envia trechos no formato padrão do OpenTelemetry."""
    for recurso in ExportTraceServiceRequest.FromString(corpo).resource_spans:
        for grupo in recurso.scope_spans:
            for s in grupo.spans:
                a = {x.key: getattr(x.value, x.value.WhichOneof("value")) for x in s.attributes}
                falha = next((x.value.string_value for e in s.events for x in e.attributes
                              if x.key == "exception.message"), None)
                anotar(s.span_id.hex(), pai=s.parent_span_id.hex() or None, nome=s.name,
                       tipo=a.get("langsmith.span.kind", "chain"),
                       inicio=s.start_time_unix_nano / 1e9, fim=s.end_time_unix_nano / 1e9,
                       entrada=a.get("gen_ai.prompt.0.content") or a.get("gen_ai.tool.call.arguments"),
                       saida=a.get("gen_ai.completion.0.content") or a.get("gen_ai.tool.call.result"),
                       erro=falha or a.get("error.type") or (s.status.message if s.status.code == 2 else None),
                       leu=a.get("gen_ai.usage.input_tokens"), escreveu=a.get("gen_ai.usage.output_tokens"))


class Servidor(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def ler(self):
        if self.headers.get("Transfer-Encoding") == "chunked":
            corpo = b""
            while tamanho := int(self.rfile.readline(), 16):
                corpo += self.rfile.read(tamanho)
                self.rfile.readline()
            self.rfile.readline()
        else:
            corpo = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        return gzip.decompress(corpo) if self.headers.get("Content-Encoding") == "gzip" else corpo

    def enviar(self, status, dados):
        corpo = json.dumps(dados).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):  # o LangChain pergunta como o LangSmith quer receber
        self.enviar(200, {"version": "simulacao", "batch_ingest_config": {
            "use_multipart_endpoint": True, "size_limit": 100, "size_limit_bytes": 20_000_000,
            "scale_up_nthreads_limit": 1, "scale_up_qsize_trigger": 1000, "scale_down_nempty_trigger": 4}})

    def do_POST(self):
        corpo = self.ler()
        if self.path.endswith("/v1/messages"):
            self.modelo(json.loads(corpo))
        elif self.path.endswith("/count_tokens"):
            self.enviar(200, {"input_tokens": len(corpo) // 4})
        elif self.path.endswith("/runs/multipart"):
            receber_langchain(corpo, self.headers["Content-Type"])
            self.enviar(202, {})
        elif self.path.endswith("/v1/traces"):
            receber_opentelemetry(corpo)
            self.enviar(200, {})
        else:
            self.enviar(404, {})

    def modelo(self, pedido):
        if pedido["model"] == "claude-nao-existe":  # a mesma resposta da API para um modelo desconhecido
            return self.enviar(404, {"type": "error", "error": {"type": "not_found_error", "message": "model: claude-nao-existe"}})
        ptc = any(f["name"] == "code_execution" for f in pedido.get("tools", []))
        pendente = isinstance(pedido["messages"][-1]["content"], list)
        if ptc and pendente and not pedido.get("container"):  # a API de verdade também recusa
            return self.enviar(400, {"type": "error", "error": {"type": "invalid_request_error", "message": "container_id is required"}})
        blocos = responder(pedido)
        lido = pedido
        if ptc and pendente:  # no PTC, o resultado da ferramenta vai para o programa, e não para o modelo
            lido = pedido | {"messages": pedido["messages"][:-1]}
        time.sleep(0.4)  # um modelo de verdade leva bem mais
        self.enviar(200, {
            "id": "msg_simulada", "type": "message", "role": "assistant", "model": pedido["model"], "content": blocos,
            "stop_reason": "tool_use" if blocos[-1]["type"] == "tool_use" else "end_turn", "stop_sequence": None,
            "container": {"id": "container_simulado", "expires_at": "2030-01-01T00:00:00Z"} if ptc else None,
            "usage": {"input_tokens": len(json.dumps(lido, ensure_ascii=False)) // 4,  # conta aproximada
                      "output_tokens": len(json.dumps(blocos, ensure_ascii=False)) // 4}})


def ambiente(ferramenta, endereco, pasta, modelo, enviar):
    """As mesmas variáveis do tutorial, com o endereço deste programa. As suas chaves ficam de fora.

    Com --enviar, só o modelo é de mentira: o destino dos rastros é o do seu .env.
    """
    fora = ("ANTHROPIC", "CREWAI") if enviar else ("ANTHROPIC", "CREWAI", "LANGSMITH", "LANGCHAIN", "OTEL", "RASTRO")
    limpo = {k: v for k, v in os.environ.items()
             if k == "ANTHROPIC_OPEN_TELEMETRY" or not k.startswith(fora)}
    limpo |= {"ANTHROPIC_API_KEY": "simulacao", "ANTHROPIC_BASE_URL": endereco, "MODELO": modelo,
              "PROJETO": f"{pasta}/exemplos", "CREWAI_DISABLE_TELEMETRY": "true", "CREWAI_TRACING_ENABLED": "false",
              "CREWAI_STORAGE_DIR": f"{pasta}/crewai", "NO_PROXY": "127.0.0.1"}
    if enviar:
        return limpo
    if ferramenta == "langchain":
        return limpo | {"LANGSMITH_TRACING": "true", "LANGSMITH_ENDPOINT": endereco, "LANGSMITH_API_KEY": "simulacao",
                        "LANGSMITH_AGENT_ID": "equipe-mural", "LANGSMITH_AGENT_ENVIRONMENT": "local",
                        "LANGSMITH_DISABLE_RUN_COMPRESSION": "true"}
    return limpo | {"OTEL_EXPORTER_OTLP_ENDPOINT": f"{endereco}/otel", "RASTRO_TEXTO": "true",
                    "OTEL_EXPORTER_OTLP_HEADERS": "x-api-key=simulacao,Langsmith-Agent-Id=equipe-mural,Langsmith-Agent-Environment=local"}


def na_tela(*comandos):
    """Roda programas que já mostram o resultado sozinhos: o ptc.py e o comparar.py."""
    if not (AQUI / "exemplos" / "mural-cheio.json").exists():
        sys.exit("Falta o arquivo exemplos/mural-cheio.json.")
    servidor = ThreadingHTTPServer(("127.0.0.1", 0), Servidor)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory() as pasta:
        for nome in {comandos[0][0], "mural_mcp.py", "mural_codigo.py"}:
            shutil.copy(AQUI / nome, pasta)
        shutil.copytree(AQUI / "exemplos", Path(pasta) / "exemplos")
        shutil.copy(AQUI / "exemplos" / "mural-cheio.json", Path(pasta) / "recados.json")
        endereco = f"http://127.0.0.1:{servidor.server_port}"
        for comando in comandos:
            r = subprocess.run(["uv", "run", "--quiet", *comando], cwd=pasta, capture_output=True, text=True,
                               env=ambiente("", endereco, pasta, "claude-de-mentira", False))
            if r.returncode:
                sys.exit(f"Não terminou como esperado:\n{(r.stderr or r.stdout)[-3000:]}")
            print(r.stdout)
    servidor.shutdown()
    print("Modelo de mentira: os tokens são uma conta aproximada, sem o texto que a API acrescenta por conta dela.")


def simular(ferramenta, provas, enviar):
    servidor = ThreadingHTTPServer(("127.0.0.1", 0), Servidor)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    endereco = f"http://127.0.0.1:{servidor.server_port}"
    with tempfile.TemporaryDirectory() as temporaria:  # uma cópia, para não trocar as suas provas e medidas
        pasta = Path(temporaria) / "equipe"
        shutil.copytree(AQUI, pasta, ignore=shutil.ignore_patterns(".env", "mural", "ensaio", "provas", "*.jsonl", "*.html", "recados.json"))
        for titulo, papel, modelo in provas:
            print(f"{titulo}...", flush=True)
            atual["prova"] = titulo
            if papel == "mural":
                programa = [f"mcp_{ferramenta}.py", "Publique um recado de boas-vindas no mural."]
            elif papel.endswith(".py"):
                shutil.copy(pasta / "exemplos" / "mural-cheio.json", pasta / "recados.json")
                programa = [f"mcp_{ferramenta}.py", PERGUNTA, papel]
            else:
                programa = [f"agente_{ferramenta}.py", papel, "exemplos/pedido.md"]
            r = subprocess.run(["uv", "run", "--quiet", *programa],
                               cwd=pasta, env=ambiente(ferramenta, endereco, pasta, modelo, enviar), capture_output=True, text=True)
            if (r.returncode == 0) == (modelo == "claude-nao-existe"):
                sys.exit(f"Esta prova não terminou como esperado:\n{(r.stderr or r.stdout)[-3000:]}")
            falha = re.search(r"Connection refused|(Failed to (export|multipart|send|batch)|LangSmith\w*Error).*", r.stderr)
            if enviar and falha:
                sys.exit(f"O agente rodou, mas o rastro não chegou ao destino:\n{falha.group()[:300]}\n"
                         "Confira o endereço, a chave e, se usa, o túnel.")
    servidor.shutdown()


# O resultado: a árvore no terminal e a página

AUTORES = {"system": "PROMPT", "human": "MENSAGEM", "user": "MENSAGEM", "ai": "AGENTE", "assistant": "AGENTE",
           "tool": "FERRAMENTA", "SystemMessage": "PROMPT", "HumanMessage": "MENSAGEM", "AIMessage": "AGENTE",
           "ToolMessage": "FERRAMENTA"}


def mensagens(dado):
    """Acha as mensagens, em qualquer profundidade do que o LangChain enviou."""
    if isinstance(dado, dict) and "content" in dado:
        yield dado.get("type", ""), dado
    elif isinstance(dado, dict) and "kwargs" in dado and "content" in dado["kwargs"]:
        yield dado["id"][-1], dado["kwargs"]
    elif isinstance(dado, (dict, list)):
        for item in dado.values() if isinstance(dado, dict) else dado:
            if isinstance(item, list) and len(item) == 2 and isinstance(item[0], str):
                yield item[0], {"content": item[1]}
            else:
                yield from mensagens(item)


def legivel(dado):
    if dado is None or isinstance(dado, str):
        return dado or ""
    textos = []
    for autor, m in mensagens(dado):
        blocos = m["content"] if isinstance(m["content"], list) else [{"type": "text", "text": m["content"]}]
        for b in blocos:
            if b.get("type") == "tool_use":
                texto = f"Pede: {b['name']} {json.dumps(b['input'], ensure_ascii=False)}"
            else:
                texto = str(b.get("text", ""))
            textos.append(f"{AUTORES.get(autor, autor)}\n{texto.strip()}")
    return "\n\n".join(textos) or json.dumps(dado, ensure_ascii=False, indent=2)


def filhos(pai):
    return sorted((t for t in trechos.values() if t.get("pai") == pai), key=lambda t: t["inicio"])


def organizar(t):
    """Um trecho pronto para mostrar. Um trecho sem tokens recebe a soma dos que estão dentro dele."""
    dentro = [organizar(f) for f in filhos(t["id"])]
    usos = [m.get("usage_metadata") for _, m in mensagens(t.get("saida"))] if t.get("tipo") == "llm" else []
    uso = next((u for u in usos if u), {})
    return {"nome": t["nome"], "tipo": t["tipo"], "segundos": round(t.get("fim", t["inicio"]) - t["inicio"], 2),
            "leu": t.get("leu") or uso.get("input_tokens") or sum(f["leu"] for f in dentro),
            "escreveu": t.get("escreveu") or uso.get("output_tokens") or sum(f["escreveu"] for f in dentro),
            "entrada": legivel(t.get("entrada")), "saida": legivel(t.get("saida")) if not t.get("erro") else "",
            "erro": t.get("erro", "").split("Traceback (most recent")[0], "dentro": dentro}


def mostrar(t, nivel=1):
    medidas = f"{t['segundos']:.2f} s" + (f"  leu {t['leu']}  escreveu {t['escreveu']}" if t["leu"] else "")
    print(f"{'  ' * nivel + t['nome']:<46} {t['tipo']:<7}{medidas}{'  ERRO' if t['erro'] else ''}")
    for f in t["dentro"]:
        mostrar(f, nivel + 1)


PAGINA = r"""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Simulação do LangSmith</title><style>
*{box-sizing:border-box}body{margin:0;font:15px/1.5 "Segoe UI",system-ui,sans-serif;color:#242424;background:#fff}
header{padding:16px 24px;border-bottom:1px solid #e0e0e0}h1{font-size:20px;margin:0}header p{margin:4px 0 0;color:#616161}
main{display:grid;grid-template-columns:minmax(300px,400px) minmax(0,1fr)}nav{padding:8px 16px 24px;border-right:1px solid #e0e0e0}
h2{font-size:14px;margin:20px 8px 6px}nav button{display:flex;gap:8px;align-items:baseline;width:100%;border:0;background:none;
font:inherit;color:inherit;text-align:left;padding:5px 8px;border-radius:4px;cursor:pointer}nav button:hover{background:#f5f5f5}
nav button[aria-current=true]{background:#ebf3fc;color:#0c3b5e;font-weight:600}nav span{margin-left:auto;color:#616161;font-weight:400;
font-size:13px;white-space:nowrap}i{font-style:normal;font-size:12px;border-radius:3px;padding:0 6px;background:#f0f0f0;color:#424242}
i.llm{background:#ebf3fc;color:#0c3b5e}i.tool{background:#fff4ce;color:#5c4400}.erro{color:#b10e1c}
section{padding:20px 24px;min-width:0}section h2{margin:0;font-size:18px}h3{font-size:14px;margin:20px 0 6px}dl{display:flex;flex-wrap:wrap;gap:4px 28px;
margin:10px 0}dt{font-size:13px;color:#616161}dd{margin:0;font-weight:600}pre{margin:0;padding:12px;background:#fafafa;border:1px solid #e0e0e0;
border-radius:4px;white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.55 Consolas,Menlo,monospace}pre.erro{background:#fdf3f4;border-color:#eeacb2}
@media(max-width:760px){main{display:block}nav{border:0;border-bottom:1px solid #e0e0e0;padding:0 8px 12px}section{padding:16px}}
</style><header><h1>Simulação do LangSmith: FERRAMENTA</h1><p>Esta não é a tela do LangSmith. Os trechos são os que o programa
enviou de verdade; as respostas, os tempos e os tokens vêm de um modelo de mentira.</p></header>
<main><nav aria-label="Rastros"></nav><section aria-live="polite"></section></main>
<script>const RASTROS=DADOS;
const nav=document.querySelector('nav'),det=document.querySelector('section'),TIPOS={llm:'modelo',tool:'ferramenta',chain:'passo'};
const el=(n,t,c)=>{const e=document.createElement(n);if(t!=null)e.textContent=t;if(c)e.className=c;return e};
function abrir(t,b){nav.querySelectorAll('button').forEach(x=>x.setAttribute('aria-current',x===b));det.replaceChildren(el('h2',t.nome));
const d=el('dl');for(const[k,v]of[['Tipo',TIPOS[t.tipo]||t.tipo],['Tempo',t.segundos.toFixed(2)+' s'],['Leu',t.leu&&t.leu+' tokens'],['Escreveu',t.escreveu&&t.escreveu+' tokens']]){if(!v)continue;
const x=el('div');x.append(el('dt',k),el('dd',v));d.append(x)}det.append(d);
if(t.erro)det.append(el('h3','Erro'),el('pre',t.erro,'erro'));
det.append(el('h3','Entrada'),el('pre',t.entrada||'Não foi enviada.'),el('h3','Saída'),el('pre',t.saida||(t.erro?'Nenhuma: o trecho terminou em erro.':'Não foi enviada.')))}
function linha(t,n){const b=el('button');b.type='button';b.style.paddingLeft=8+n*18+'px';b.append(el('i',TIPOS[t.tipo]||t.tipo,t.tipo),el('div',t.nome,t.erro?'erro':''),
el('span',t.erro?'erro':t.segundos.toFixed(2)+' s'));b.onclick=()=>{abrir(t,b);if(innerWidth<=760)det.scrollIntoView()};nav.append(b);t.dentro.forEach(f=>linha(f,n+1))}
for(const[titulo,lista]of RASTROS){nav.append(el('h2',titulo));lista.forEach(t=>linha(t,0))}abrir(RASTROS[0][1][0],nav.querySelector('button'))</script></html>
"""


if __name__ == "__main__":
    ferramenta, *opcoes = sys.argv[1:] or [""]
    if ferramenta in ("ptc", "comparar") and not opcoes:
        na_tela(*([["ptc.py"], ["ptc.py", "--direto"]] if ferramenta == "ptc" else [["comparar.py", PERGUNTA]]))
        sys.exit()
    if ferramenta not in ("langchain", "crewai") or not set(opcoes) <= {"--enviar", "--sem-erro", "--mcp", "--codigo"}:
        sys.exit(__doc__)
    enviar = "--enviar" in opcoes
    pedida = "--codigo" if "--codigo" in opcoes else "--mcp" if "--mcp" in opcoes else ""
    provas = [p for p in PROVAS if pedida == ("--codigo" if p[1].endswith(".py") else "--mcp" if p[1] == "mural" else "")]
    provas = [p for p in provas if "--sem-erro" not in opcoes or p[2] != "claude-nao-existe"]
    if enviar and not (os.environ.get("OTEL_EXPORTER_OTLP_ENDPOINT") or os.environ.get("LANGSMITH_TRACING") == "true"):
        sys.exit("O seu .env não diz para onde enviar. Rode com uv run --env-file .env simular.py ...")
    simular(ferramenta, provas, enviar)
    if enviar:
        print("\nPronto. Os rastros foram para o destino do seu .env: procure por lá.")
        sys.exit()
    rastros = [(titulo, [organizar(t) for t in filhos(None) if t["prova"] == titulo]) for titulo, *_ in provas]
    for titulo, lista in rastros:
        print(f"\n{titulo}")
        if not lista:
            sys.exit("Nenhum trecho chegou.")
        for t in lista:
            mostrar(t)
    destino = AQUI / f"simulacao-{ferramenta}.html"
    dados = json.dumps(rastros, ensure_ascii=False).replace("<", "\\u003c")
    nome = {"langchain": "LangChain", "crewai": "CrewAI"}[ferramenta]
    destino.write_text(PAGINA.replace("FERRAMENTA", nome, 1).replace("DADOS", dados, 1), encoding="utf-8")
    print(f"\nAbra {destino.name} no navegador para ler as entradas e as saídas.")
