"""Respostas em formato fixo, para o programa decidir sem interpretar texto."""

from typing import Literal

from pydantic import BaseModel, Field


class Arquivo(BaseModel):
    caminho: Literal["app.py", "test_app.py"]
    conteudo: str = Field(description="O arquivo inteiro, não só o trecho que mudou")


class Codigo(BaseModel):
    arquivos: list[Arquivo]
    resumo: str = Field(description="O que mudou, em até cinco linhas")


class Parecer(BaseModel):
    aprovado: bool
    problemas: list[str] = Field(description="Um item por problema. Vazia se aprovado")
    relatorio: str = Field(description="O que foi conferido e o resultado, em Markdown")


class Documentos(BaseModel):
    readme: str = Field(description="README.md completo")
    registro: str = Field(description="Registro da tarefa, em Markdown")


class Chamado(BaseModel):
    titulo: str = Field(max_length=120)
    gravidade: Literal["alta", "media", "baixa"]
    descricao: str = Field(description="Descrição da issue, em Markdown")
