# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["anthropic==2.25.0"]
# ///
"""PTC passo a passo: o Claude escreve um programa, e o programa chama a sua ferramenta.

uv run --env-file .env ptc.py              com PTC
uv run --env-file .env ptc.py --direto     sem PTC, para comparar

Mostra na tela cada passo da conversa com a API. A ferramenta lê exemplos/mural-cheio.json.
"""

import json
import os
import sys
from pathlib import Path

from anthropic import Anthropic

MODELO = os.environ.get("MODELO", "claude-sonnet-5-6")
EXECUCAO = "code_execution_20260120"
PTC = "--direto" not in sys.argv
PERGUNTA = "Quem escreveu mais recados sobre reunião?"
MURAL = json.loads((Path(__file__).resolve().parent / "exemplos" / "mural-cheio.json").read_text(encoding="utf-8"))
PESSOAS = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gabriela", "Hugo"]


def recados_de(pessoa):
    """A ferramenta. É uma função comum, e roda neste computador."""
    return [r for r in MURAL if r.split(" ", 1)[1].startswith(f"{pessoa}:")]


# Passo 1: a ferramenta, com a permissão para o programa usá-la
ferramenta = {
    "name": "recados_de",
    "description": "Lista os recados que uma pessoa escreveu no mural. "
                   'Devolve um JSON: uma lista de textos, como ["04/12 Ana: a reunião mudou de sala"].',
    "input_schema": {"type": "object", "properties": {"pessoa": {"type": "string", "enum": PESSOAS}},
                     "required": ["pessoa"]},
}
ferramentas = [ferramenta]
if PTC:
    ferramenta["allowed_callers"] = [EXECUCAO]
    ferramentas.append({"type": EXECUCAO, "name": "code_execution"})

api = Anthropic()
conversa = [{"role": "user", "content": PERGUNTA}]
ambiente, leu, escreveu = {}, 0, 0
print(f"Você: {PERGUNTA}")

for ida in range(1, 16):
    r = api.messages.create(model=MODELO, max_tokens=16000, tools=ferramentas, messages=conversa, **ambiente)
    leu += r.usage.input_tokens
    escreveu += r.usage.output_tokens
    print(f"\n--- Resposta {ida} da API (stop_reason: {r.stop_reason})")

    # Passo 2: o que veio na resposta
    for b in r.content:
        if b.type == "server_tool_use":
            print("O Claude escreveu este programa:\n\n    " + b.input.get("code", "").strip().replace("\n", "\n    ") + "\n")
        elif b.type == "tool_use":
            print(f"Pedido: {b.name}({b.input['pessoa']!r})  quem chama: {b.caller.type if b.caller else 'direct'}")
        elif b.type == "code_execution_tool_result":
            print("O programa terminou e imprimiu:", getattr(b.content, "stdout", b.content))
        elif b.type == "text":
            print("Claude:", b.text)

    # Passos 4 e 5: ou o programa pede mais, ou acabou
    conversa.append({"role": "assistant", "content": r.content})
    if r.stop_reason == "pause_turn":
        continue
    if r.stop_reason != "tool_use":
        break

    # Passo 3: rodar a ferramenta aqui e devolver só os resultados, para o mesmo ambiente
    if r.container:
        ambiente = {"container": r.container.id}
    conversa.append({"role": "user", "content": [
        {"type": "tool_result", "tool_use_id": b.id, "content": json.dumps(recados_de(b.input["pessoa"]), ensure_ascii=False)}
        for b in r.content if b.type == "tool_use"]})
    print(f"Este computador devolveu {len(conversa[-1]['content'])} resultado(s).")

print(f"\n{'Com' if PTC else 'Sem'} PTC: leu {leu} tokens, escreveu {escreveu}, em {ida} respostas.")
