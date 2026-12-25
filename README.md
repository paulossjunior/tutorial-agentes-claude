# Tutorial: agentes com Claude no seu servidor

Trilha de estudos em português, do primeiro uso do Claude Code a um servidor que transforma issues do GitHub em pull requests documentados.

**Site:** https://paulossjunior.github.io/tutorial-agentes-claude/

## O que há aqui

- **Mapa de estudos:** sete etapas em 16 semanas, com cursos e documentação oficiais, projetos práticos e critérios para avançar. O progresso fica salvo no navegador.
- **Tutorial do servidor:** instalação do Multica com Claude Code, em sete passos.
- **`modelos/`:** os arquivos usados no tutorial.

| Arquivo | Onde usar |
|---|---|
| [`Caddyfile`](modelos/Caddyfile) | `/etc/caddy/Caddyfile`, no servidor |
| [`agente.md`](modelos/agente.md) | Instruções do agente no Multica |
| [`runbook.md`](modelos/runbook.md) | Roteiro da automação |
| [`filtros.json`](modelos/filtros.json) | Filtro do webhook |
| [`registro-modelo.md`](modelos/registro-modelo.md) | `docs/registros/MODELO.md`, no seu projeto |
| [`exige-registro.yml`](modelos/exige-registro.yml) | `.github/workflows/`, no seu projeto |

Antes de usar, troque `multica.example.com`, `SEU-USUARIO` e `SEU-REPO`.

## Como funciona

1. Você aplica a etiqueta `agente` em uma issue.
2. O GitHub avisa o Multica, no seu servidor, por webhook.
3. O Claude Code implementa a mudança, roda os testes e escreve o registro.
4. O agente abre um pull request, e você revisa e decide o merge.

## Editar o site

O site é um único arquivo, [`index.html`](index.html), sem etapa de build. Abra-o no navegador para ver as mudanças. Os modelos aparecem também dentro da página: ao alterar um, altere o outro.

Conteúdo conferido em 25 de dezembro de 2026. O fluxo completo ainda não foi executado em um servidor real; confira a documentação oficial de cada ferramenta.
