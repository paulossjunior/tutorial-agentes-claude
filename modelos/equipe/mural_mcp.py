# /// script
# requires-python = ">=3.11,<3.14"
# dependencies = ["mcp==2.4.1"]
# ///
"""O mural de recados como servidor MCP: duas ferramentas que qualquer agente pode usar.

Você não roda este arquivo. Quem o liga e desliga é o programa do agente, que conversa com ele
pela entrada e pela saída padrão. Por isso ele não abre porta nem escreve na tela.
Os recados ficam em recados.json, ao lado deste arquivo.
"""

import json
from pathlib import Path

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError

ARQUIVO = Path(__file__).resolve().parent / "recados.json"
LIMITE = 280

servidor = MCPServer("mural")


def ler():
    return json.loads(ARQUIVO.read_text(encoding="utf-8")) if ARQUIVO.exists() else []


@servidor.tool()
def listar_recados() -> list[str]:
    """Lista os recados do mural, do mais novo para o mais antigo."""
    return ler()


@servidor.tool()
def publicar_recado(texto: str) -> str:
    """Publica um recado no mural. O texto precisa ter de 1 a 280 letras."""
    texto = texto.strip()
    if not texto:
        raise ToolError("Escreva um recado. O texto veio vazio.")
    if len(texto) > LIMITE:
        raise ToolError(f"O recado tem {len(texto)} letras. O limite é {LIMITE}.")
    recados = [texto, *ler()]
    ARQUIVO.write_text(json.dumps(recados, ensure_ascii=False, indent=1), encoding="utf-8")
    return f"Publicado. O mural tem {len(recados)} recado(s)."


if __name__ == "__main__":
    servidor.run()
