# Tutorial: agentes com Claude no seu servidor

Trilha de estudos em português, do primeiro uso do Claude Code a um servidor que transforma issues do GitHub em pull requests documentados.

**Site:** https://paulossjunior.github.io/tutorial-agentes-claude/

## O que há aqui

- **Mapa de estudos:** sete etapas em 16 semanas, com cursos e documentação oficiais, projetos práticos e critérios para avançar. O progresso fica salvo no navegador.
- **[Tutorial 1](https://paulossjunior.github.io/tutorial-agentes-claude/#tutorial):** o que é o Multica, o servidor mínimo e a instalação com Claude Code. A issue chega por webhook.
- **[Tutorial 2](https://paulossjunior.github.io/tutorial-agentes-claude/#periodico):** o Multica busca issues novas periodicamente, sem domínio nem webhook, e registra o que foi feito.
- **`modelos/`:** os arquivos usados no tutorial.

| Arquivo | Onde usar |
|---|---|
| [`Caddyfile`](modelos/Caddyfile) | `/etc/caddy/Caddyfile`, no servidor |
| [`agente.md`](modelos/agente.md) | Instruções do agente no Multica |
| [`runbook.md`](modelos/runbook.md) | Roteiro da automação com webhook |
| [`runbook-periodico.md`](modelos/runbook-periodico.md) | Roteiro da busca periódica |
| [`filtros.json`](modelos/filtros.json) | Filtro do webhook |
| [`registro-modelo.md`](modelos/registro-modelo.md) | `docs/registros/MODELO.md`, no seu projeto |
| [`exige-registro.yml`](modelos/exige-registro.yml) | `.github/workflows/`, no seu projeto |

Antes de usar, troque `multica.example.com`, `SEU-USUARIO` e `SEU-REPO`.

## Servidor mínimo

| Item | Mínimo | Com folga |
|---|---|---|
| Sistema | Ubuntu Server 24.04 LTS, 64 bits | O mesmo |
| Memória | 8 GB | 16 GB |
| Processador | 2 vCPU | 4 vCPU |
| Disco | 40 GB SSD | 80 GB SSD |
| Rede, com webhook | IPv4 público fixo, portas 22, 80 e 443, um subdomínio | O mesmo |
| Rede, com busca periódica | Acesso por SSH | O mesmo |

O Claude Code pede 4 GB ou mais de memória. O Multica não publica um mínimo; os demais números são estimativas para uma tarefa por vez. Veja [como criar e preparar a máquina](https://paulossjunior.github.io/tutorial-agentes-claude/#minimo).

## Como funciona

1. Você aplica a etiqueta `agente` em uma issue.
2. O GitHub avisa o Multica por webhook, ou o Multica encontra a issue na próxima busca.
3. O Claude Code implementa a mudança, roda os testes e escreve o registro.
4. O agente abre um pull request, e você revisa e decide o merge.

## Editar o site

O site é um único arquivo, [`index.html`](index.html), sem etapa de build. Abra-o no navegador para ver as mudanças. Os modelos aparecem também dentro da página: ao alterar um, altere o outro.

Conteúdo conferido em 26 de dezembro de 2026. O fluxo completo ainda não foi executado em um servidor real; confira a documentação oficial de cada ferramenta.
