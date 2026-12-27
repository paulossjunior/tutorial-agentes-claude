# Tutorial: agentes com Claude no seu servidor

Trilha de estudos em português, do primeiro uso do Claude Code a um servidor que transforma issues do GitHub em pull requests documentados.

**Site:** https://paulossjunior.github.io/tutorial-agentes-claude/

## O que há aqui

A documentação segue o [Diátaxis](https://diataxis.fr): uma página para cada necessidade.

| Página | Para quando você quer |
|---|---|
| [Mapa de estudos](https://paulossjunior.github.io/tutorial-agentes-claude/) | Planejar: sete etapas em 16 semanas, com cursos e documentação oficiais |
| [Roteiro](https://paulossjunior.github.io/tutorial-agentes-claude/roteiro.html) | Escolher por onde começar: mapa que liga o Tutorial, os Guias e o Avançado, com caminhos por objetivo e progresso |
| [Tutorial](https://paulossjunior.github.io/tutorial-agentes-claude/tutorial.html) | Aprender fazendo: de uma máquina virtual no seu computador ao primeiro pull request, em onze paradas, e depois para um [servidor alugado](https://paulossjunior.github.io/tutorial-agentes-claude/servidor.html), com uma [preparação](https://paulossjunior.github.io/tutorial-agentes-claude/preparo.html) para quem nunca usou terminal ou GitHub |
| [Avançado](https://paulossjunior.github.io/tutorial-agentes-claude/equipe.html) | Ir além: equipe de nove agentes em CrewAI, LangChain ou Multica, explicada para leigos e com todos os prompts; medição e otimização com OpenTelemetry e LangSmith; padrões de projeto, especificação primeiro e boas práticas |
| [Guias](https://paulossjunior.github.io/tutorial-agentes-claude/guias.html) | Resolver: usar em um projeto seu, escrever issues, corrigir entregas, controlar custos, exigir registro, webhook, pausar, atualizar |
| [Referência](https://paulossjunior.github.io/tutorial-agentes-claude/referencia.html) | Consultar: requisitos, portas, etiquetas, horários e comandos |
| [Explicação](https://paulossjunior.github.io/tutorial-agentes-claude/explicacao.html) | Entender: por que funciona assim, segurança e alternativas |

Os arquivos usados no servidor ficam em `modelos/`:

| Arquivo | Onde usar |
|---|---|
| [`Caddyfile`](modelos/Caddyfile) | `/etc/caddy/Caddyfile`, no servidor |
| [`agente.md`](modelos/agente.md) | Instruções do agente no Multica |
| [`runbook.md`](modelos/runbook.md) | Roteiro da automação com webhook |
| [`runbook-periodico.md`](modelos/runbook-periodico.md) | Roteiro da busca periódica |
| [`filtros.json`](modelos/filtros.json) | Filtro do webhook |
| [`registro-modelo.md`](modelos/registro-modelo.md) | `docs/registros/MODELO.md`, no seu projeto |
| [`issue-modelo.md`](modelos/issue-modelo.md) | `.github/ISSUE_TEMPLATE/`, no seu projeto |
| [`exige-registro.yml`](modelos/exige-registro.yml) | `.github/workflows/`, no seu projeto |
| [`equipe/`](modelos/equipe) | Equipe de agentes: prompts, programas, exemplos de resposta, medição, avaliação, serviços e contrato do projeto. Copie para `~/equipe`, no servidor |

Antes de usar, troque `multica.example.com`, `SEU-USUARIO` e `SEU-REPO`. Os comandos do site fazem essa troca.

## Como funciona

1. Você aplica a etiqueta `agente` em uma issue.
2. O GitHub avisa o Multica por webhook, ou o Multica encontra a issue na próxima busca.
3. O Claude Code implementa a mudança, roda os testes e escreve o registro.
4. O agente abre um pull request, e você revisa, comenta para pedir correção ou aceita.

## Editar o site

São páginas HTML sem etapa de build. O tutorial começa em `tutorial.html`, segue de `parada-01.html` a `parada-11.html` e termina em `limpeza.html`. O estilo comum está em `site.css`, com valores do [Fluent 2](https://fluent2.microsoft.design) da Microsoft (licença MIT), e o do mapa em `mapa.css`. `site.js` copia comandos, preenche os dados do aluno e guarda o progresso no navegador. As páginas leem os arquivos de `modelos/` na hora; edite só o arquivo.

Para ver as mudanças, rode na pasta do projeto e abra `http://localhost:4173`:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Conteúdo conferido em 27 de dezembro de 2026. Os programas da equipe foram executados com respostas simuladas do modelo, do GitHub e do Multica. A instalação, a entrega de uma tarefa e a correção pela issue foram testadas em uma máquina virtual, em um Mac. O servidor alugado ainda não foi testado; confira a documentação oficial de cada ferramenta.
