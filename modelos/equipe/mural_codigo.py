# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["fastmcp[code-mode]==4.2.11"]
# ///
"""O mesmo mural, em Code Mode: o agente escreve um programa curto, em vez de pedir uma ferramenta por vez.

Fica na frente do mural_mcp.py, que não muda. O programa do agente roda isolado: não abre arquivos nem a
internet, e só consegue chamar as ferramentas do mural. Só a resposta final volta para a conversa.
"""

from pathlib import Path

from fastmcp.experimental.transforms.code_mode import CodeMode
from fastmcp.server import create_proxy

COMO = """Roda um programa curto em Python e devolve só o que vier depois do return.
Dentro do programa, chame a ferramenta assim: r = await call_tool("listar_recados", {})
r["result"] é a lista de recados, do mais novo para o mais antigo. Cada recado é um texto,
como "04/12 Ana: a reunião mudou de sala".
Devolva só a resposta, nunca a lista inteira. Se precisar conferir o formato, devolva os 3 primeiros.
"""
MURAL = str(Path(__file__).resolve().parent / "mural_mcp.py")  # o caminho completo: funciona em qualquer pasta
mural = create_proxy({"mcpServers": {"mural": {"command": "uv", "args": ["run", MURAL]}}}, name="mural-codigo")
mural.disable(names={"publicar_recado"})  # aqui, só leitura: publicar continua no mural_mcp.py
mural.add_transform(CodeMode(
    discovery_tools=[],  # é uma ferramenta só, e COMO já a descreve. Com muitas, apague esta linha
    execute_description=COMO,
    max_tool_calls=10,
    wall_clock_timeout_secs=60,
))

if __name__ == "__main__":
    mural.run(show_banner=False)
