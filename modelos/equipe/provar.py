"""Prova um agente sozinho, sem a equipe. Quem chama é agente_crewai.py ou agente_langchain.py.

Cada arquivo informado vira uma seção da mensagem. A resposta fica em provas/PAPEL.md.
"""

import sys
from pathlib import Path

import comum
from formatos import Chamado, Codigo, Documentos, Parecer

FORMATOS = {"desenvolvedor": Codigo, "tester": Parecer, "pentester": Parecer, "documentador": Documentos,
            "devops-deploy": Parecer, "devops-monitoramento": Chamado}
VEEM_O_CODIGO = {"arquiteto", "desenvolvedor", "pentester", "documentador", "devops-monitoramento"}


def provar(trabalhar, nome="", *arquivos):
    if not arquivos or not (comum.AQUI / "papeis" / f"{nome}.md").exists():
        sys.exit("Informe um papel e pelo menos um arquivo. Exemplo: po provas/pedido.md")
    partes = {Path(a).stem: Path(a).read_text(encoding="utf-8") for a in arquivos}
    if nome in VEEM_O_CODIGO:
        partes |= {"contrato": comum.contrato(), "codigo_atual": comum.codigo_atual()}
    mensagem, formato = comum.entrada(**partes), FORMATOS.get(nome)

    if nome in ("tester", "pentester"):
        with comum.copia_de_teste() as requisitar:
            if requisitar is None:
                sys.exit("A aplicação não respondeu em /saude. Prove antes o desenvolvedor.")
            resposta = trabalhar(nome, mensagem, formato, [requisitar])
            if not requisitar.respostas:
                print("\nAtenção: o agente não testou nada. Não confie neste parecer e rode de novo.")
    else:
        resposta = trabalhar(nome, mensagem, formato)

    if nome == "desenvolvedor":
        comum.gravar(resposta)
        passou, saida = comum.testar()
        print(saida, "\nTestes: passaram" if passou else "\nTestes: falharam")
    texto = resposta if isinstance(resposta, str) else em_texto(resposta)
    destino = comum.AQUI / "provas" / f"{nome}.md"
    destino.parent.mkdir(exist_ok=True)
    destino.write_text(texto + "\n", encoding="utf-8")
    print(f"\n{texto}\n\nGuardado em provas/{nome}.md")


def em_texto(resposta):
    partes = resposta.model_dump(exclude={"arquivos"})
    return comum.entrada(**{k: "\n".join(f"- {x}" for x in v) if isinstance(v, list) else str(v)
                            for k, v in partes.items()})
