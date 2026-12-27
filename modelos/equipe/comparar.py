# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["anthropic==2.25.0", "fastmcp==4.2.11"]
# ///
"""Faz a mesma pergunta ao mural de três jeitos e compara os tokens.

uv run --env-file .env comparar.py
uv run --env-file .env comparar.py "Quantos recados cada pessoa escreveu?"

direto   o modelo pede a ferramenta e lê a lista inteira
codigo   Code Mode: o modelo escreve um programa, que roda neste computador (mural_codigo.py)
ptc      PTC: o modelo escreve um programa, que roda na Anthropic e pede a ferramenta a este computador

Usa a API da Anthropic direto, sem LangChain nem CrewAI, para deixar à vista o que muda entre os três.
"""

import asyncio
import json
import os
import sys
import time

from anthropic import Anthropic
from fastmcp import Client

MODELO = os.environ.get("MODELO", "claude-sonnet-5-6")
EXECUCAO = "code_execution_20260120"  # a versão do ambiente da Anthropic que aceita PTC
FORMATO = ' Devolve um JSON: uma lista de textos, como ["04/12 Ana: a reunião mudou de sala"].'
PAPEL = "Você cuida do mural de recados. Use as ferramentas do mural e responda em uma frase, em português."
SERVIDOR = {"direto": "mural_mcp.py", "codigo": "mural_codigo.py", "ptc": "mural_mcp.py"}
api = Anthropic()


async def oferecer(mural, jeito):
    """A lista de ferramentas que vai para o modelo. É aqui que os três jeitos se separam."""
    ferramentas = [{"name": f.name, "description": f.description, "input_schema": f.inputSchema}
                   for f in await mural.list_tools() if f.name != "publicar_recado"]  # aqui, só leitura
    if jeito != "codigo":  # no Code Mode, o mural_codigo.py já explica o formato
        for f in ferramentas:
            f["description"] += FORMATO
    if jeito == "ptc":
        for f in ferramentas:
            f["allowed_callers"] = [EXECUCAO]  # só o programa chama; o modelo, não
        ferramentas.append({"type": EXECUCAO, "name": "code_execution"})
    return ferramentas


async def usar(mural, pedido):
    """Chama a ferramenta no servidor MCP e devolve o resultado no formato da API."""
    r = await mural.call_tool(pedido.name, pedido.input, raise_on_error=False)
    dados = (r.structured_content or {}).get("result")
    texto = json.dumps(dados, ensure_ascii=False) if dados is not None else "\n".join(b.text for b in r.content)
    return {"type": "tool_result", "tool_use_id": pedido.id, "content": texto, "is_error": r.is_error}


async def perguntar(jeito, pergunta):
    conversa = [{"role": "user", "content": pergunta}]
    conta = {"idas": 0, "leu": 0, "escreveu": 0, "programa": ""}
    extra, inicio = {}, time.time()
    async with Client({"mcpServers": {"mural": {"command": "uv", "args": ["run", SERVIDOR[jeito]]}}}) as mural:
        ferramentas = await oferecer(mural, jeito)
        while conta["idas"] < 15:
            r = api.messages.create(model=MODELO, max_tokens=16000, system=PAPEL, tools=ferramentas,
                                    messages=conversa, **extra)
            conta["idas"] += 1
            conta["leu"] += r.usage.input_tokens + (r.usage.cache_read_input_tokens or 0) + (r.usage.cache_creation_input_tokens or 0)
            conta["escreveu"] += r.usage.output_tokens
            conversa.append({"role": "assistant", "content": r.content})
            if r.container:  # no PTC, o programa ficou parado à espera: o próximo pedido precisa voltar ao mesmo lugar
                extra = {"container": r.container.id}
            for b in r.content:
                if b.type in ("tool_use", "server_tool_use") and "code" in b.input:
                    conta["programa"] += b.input["code"].strip() + "\n"
            if r.stop_reason == "tool_use":
                pedidos = [b for b in r.content if b.type == "tool_use"]
                conversa.append({"role": "user", "content": [await usar(mural, p) for p in pedidos]})
            elif r.stop_reason != "pause_turn":
                texto = " ".join(b.text for b in r.content if b.type == "text") or f"(parou: {r.stop_reason})"
                return conta | {"resposta": texto.strip(), "segundos": time.time() - inicio}
    sys.exit(f"{jeito}: 15 idas ao modelo sem terminar.")


def main():
    if len(sys.argv) > 2 or sys.argv[1:2] in (["-h"], ["--help"]):
        sys.exit(__doc__)
    pergunta = sys.argv[1] if len(sys.argv) == 2 else "Quantos recados do mural falam de reunião?"
    print(pergunta)
    contas = {jeito: asyncio.run(perguntar(jeito, pergunta)) for jeito in SERVIDOR}
    for jeito, c in contas.items():
        if c["programa"]:
            print(f"\nO programa que o modelo escreveu, em {jeito}:\n\n  " + c["programa"].strip().replace("\n", "\n  "))
    print(f"\n{'jeito':<9}{'idas':>5}{'leu':>9}{'escreveu':>10}{'segundos':>10}  resposta")
    for jeito, c in contas.items():
        print(f"{jeito:<9}{c['idas']:>5}{c['leu']:>9}{c['escreveu']:>10}{c['segundos']:>10.1f}  {c['resposta'][:200]}")


if __name__ == "__main__":
    main()
