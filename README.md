# Tutorial: agentes com Claude no seu servidor

Trilha de estudos em português, do primeiro uso do Claude Code a um servidor que transforma issues do GitHub em pull requests documentados.

**Site:** https://paulossjunior.github.io/tutorial-agentes-claude/

## O que há aqui

A documentação segue o [Diátaxis](https://diataxis.fr): uma página para cada necessidade.

| Página | Para quando você quer |
|---|---|
| [Mapa de estudos](https://paulossjunior.github.io/tutorial-agentes-claude/) | Planejar: sete etapas em 16 semanas, com cursos e documentação oficiais |
| [Roteiro](https://paulossjunior.github.io/tutorial-agentes-claude/roteiro.html) | Escolher por onde começar: mapa com as sete linhas do curso, com caminhos por objetivo e progresso |
| Automatize com Multica: [tutorial](https://paulossjunior.github.io/tutorial-agentes-claude/tutorial.html) | Aprender fazendo: de uma máquina virtual no seu computador ao primeiro pull request, em onze paradas, e depois para um [servidor alugado](https://paulossjunior.github.io/tutorial-agentes-claude/servidor.html), com uma [preparação](https://paulossjunior.github.io/tutorial-agentes-claude/preparo.html) para quem nunca usou terminal ou GitHub |
| Automatize com Multica: [guias](https://paulossjunior.github.io/tutorial-agentes-claude/guias.html) | Resolver: usar em um projeto seu, escrever issues, corrigir entregas, controlar custos, exigir registro, webhook, pausar, atualizar, acompanhar pelo aplicativo do Multica |
| Automatize com Multica: [referência](https://paulossjunior.github.io/tutorial-agentes-claude/referencia.html) | Consultar: requisitos, portas, etiquetas, horários e comandos |
| Automatize com Multica: [explicação](https://paulossjunior.github.io/tutorial-agentes-claude/explicacao.html) | Entender: desenho animado da arquitetura, por que funciona assim, segurança e alternativas |
| [Equipe de Agentes](https://paulossjunior.github.io/tutorial-agentes-claude/equipe.html) | Ir além: equipe de nove agentes em CrewAI, LangChain ou Multica, explicada para leigos e com todos os prompts; medição e otimização com OpenTelemetry, LangSmith ou Langfuse, com simulação sem conta e sem custo, e guias do [Langfuse](https://paulossjunior.github.io/tutorial-agentes-claude/langfuse.html) e do [LangSmith](https://paulossjunior.github.io/tutorial-agentes-claude/langsmith.html); um [servidor para CrewAI e LangChain](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe.html) que transforma issues em pull requests, com desenho animado da arquitetura; ferramentas com MCP, Code Mode e PTC; padrões de projeto e boas práticas |
| Equipe de Agentes: [consulta](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-consulta.html) | Consultar: palavras que a equipe entende, etiquetas, comandos, linhas do `.env`, pastas, portas e limites |
| [Especifique com SDD](https://paulossjunior.github.io/tutorial-agentes-claude/sdd.html) | Combinar o que construir antes do código, com Spec Kit ou OpenSpec: a ideia, os dois tutoriais, a comparação e outras ferramentas |
| [Domine os agentes](https://paulossjunior.github.io/tutorial-agentes-claude/orquestrar.html) | Decidir com medida: um agente ou vários, em [paralelo](https://paulossjunior.github.io/tutorial-agentes-claude/orquestrar-2.html), o [modelo certo por tarefa](https://paulossjunior.github.io/tutorial-agentes-claude/escolher-modelo.html), [avaliação](https://paulossjunior.github.io/tutorial-agentes-claude/avaliar.html), [segurança](https://paulossjunior.github.io/tutorial-agentes-claude/seguranca.html), [contexto e memória](https://paulossjunior.github.io/tutorial-agentes-claude/contexto.html), [ganchos e subagentes](https://paulossjunior.github.io/tutorial-agentes-claude/ganchos.html), [consulta a documentos](https://paulossjunior.github.io/tutorial-agentes-claude/documentos.html) e [A2A](https://paulossjunior.github.io/tutorial-agentes-claude/a2a.html) |
| Domine os agentes: [consulta dos modelos](https://paulossjunior.github.io/tutorial-agentes-claude/consulta-modelos.html) | Consultar: preços de cada modelo, quando usar, onde trocar e níveis de esforço |
| [Experimente o Pi](https://paulossjunior.github.io/tutorial-agentes-claude/pi.html) | Conhecer uma alternativa ao Claude Code: da anotação de reunião à lista de tarefas, com um comando seu. Há também [cinco exemplos com telas](https://paulossjunior.github.io/tutorial-agentes-claude/pi-exemplos.html), [um pacote pronto da galeria](https://paulossjunior.github.io/tutorial-agentes-claude/pi-galeria.html), [um pacote para você criar](https://paulossjunior.github.io/tutorial-agentes-claude/pi-pacote.html) e [SDD só com o Pi](https://paulossjunior.github.io/tutorial-agentes-claude/pi-sdd.html) |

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
| [`sdd/`](modelos/sdd) | Mural pequeno em Python, para treinar especificação. Copie para uma pasta sua |
| [`pi-sdd/`](modelos/pi-sdd) | Pacote do Pi: especificação e arquitetura antes do código, com fluxos que você define. Instale com `pi install` |
| [`orquestra/`](modelos/orquestra) | Três tarefas para comparar um agente, dois ou uma equipe, e um modelo com outro. Copie para `~/orquestra` |
| [`avalia/`](modelos/avalia), [`seguranca/`](modelos/seguranca), [`contexto/`](modelos/contexto), [`ganchos/`](modelos/ganchos), [`documentos/`](modelos/documentos), [`a2a/`](modelos/a2a) | Um exercício para cada parte de Domine os agentes |
| [`equipe/`](modelos/equipe) | Equipe de agentes: prompts, programas, exemplos de resposta, medição, avaliação, serviços e contrato do projeto. Copie para `~/equipe`, no servidor |

Antes de usar, troque `multica.example.com`, `SEU-USUARIO` e `SEU-REPO`. Os comandos do site fazem essa troca.

## Como funciona

1. Você aplica a etiqueta `agente` em uma issue.
2. O GitHub avisa o Multica por webhook, ou o Multica encontra a issue na próxima busca.
3. O Claude Code implementa a mudança, roda os testes e escreve o registro.
4. O agente abre um pull request, e você revisa, comenta para pedir correção ou aceita.

## Editar o site

São páginas HTML sem etapa de build. O tutorial começa em `tutorial.html`, segue de `parada-01.html` a `parada-11.html` e termina em `limpeza.html`. Os desenhos animados usam `arquitetura.js` e `arquitetura.css`. As peças e as mensagens de cada um estão em `desenho-equipe.js` (servidor da equipe), `desenho-multica.js` (servidor com o Multica) e `desenho-projeto.js` (projetos com CrewAI e LangChain). O trem do tutorial é à parte, em `desenho-trem.js`, e o do mapa de estudos, em `desenho-mapa.js`, que lê os nomes e os projetos da lista de etapas do `index.html`. O do roteiro, em `desenho-roteiro.js`, usa os dois desenhos SVG do `roteiro.html` e lê os textos das listas da própria página. O estilo comum está em `site.css`, com valores do [Fluent 2](https://fluent2.microsoft.design) da Microsoft (licença MIT), e o do mapa em `mapa.css`. O caminho no topo de cada página (`<nav class="mig">`) é HTML comum e usa os nomes do menu ao lado: página nova ou nome trocado, mude nos dois. Toda página de conteúdo termina com a seção "Tutoriais oficiais" (`id="oficiais"`), só com fontes oficiais e em português quando houver. `site.js` copia comandos, preenche os dados do aluno e guarda o progresso no navegador. As páginas leem os arquivos de `modelos/` na hora; edite só o arquivo. Nas páginas de MCP, o número da parte não é o do arquivo: `mcp-ligar.html` é a parte 2, e `mcp-2.html`, a parte 3. Os nomes ficaram para não quebrar links de fora.

Para ver as mudanças, rode na pasta do projeto e abra `http://localhost:4173`:

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Conteúdo conferido em 27 de dezembro de 2026. Os programas da equipe foram executados com respostas simuladas do modelo, do GitHub e do Multica. A instalação, a entrega de uma tarefa e a correção pela issue foram testadas em uma máquina virtual, em um Mac. O servidor alugado ainda não foi testado; confira a documentação oficial de cada ferramenta.

## Histórico de mudanças

**Versão atual: 1.21.1.** O número aparece no rodapé do site.

O primeiro número muda quando o caminho do aluno muda e quem já começou precisa refazer algum passo. O segundo, quando entra conteúdo novo. O terceiro, quando só há correções. A 1.0.0 é a primeira versão numerada; as anteriores receberam número depois, a partir dos commits.

Cada item leva ao commit; a [lista completa](https://github.com/paulossjunior/tutorial-agentes-claude/commits/main) está no GitHub.

### 1.21.1: o OpenSpec com a equipe, testado

31 de dezembro de 2026

**Corrigido**

- Equipe com CrewAI e com LangChain: o tester agora envia cookies e consegue agir como dois navegadores. Antes, ele podia dizer que testou sem ter como. Abrir só o `/saude` também não conta mais como teste
- O Product Owner mantém os códigos da especificação, como FR-001, em vez de criar outros
- Equipe com LangChain: quando a entrega para no meio, a mensagem diz como recomeçar
- Já montou a equipe? Copie de novo `comum.py` e `papeis/po.md`. Com Multica, envie o `po.md` novo ao Product Owner

**Mudou**

- [Faça o mesmo com o OpenSpec](https://paulossjunior.github.io/tutorial-agentes-claude/especificacao.html#openspec): o pedido certo para o mural da web, o que conferir no plano e o resultado do teste

### 1.21.0: uma consulta para os modelos

31 de dezembro de 2026

**Entrou**

- [Consulta dos modelos](https://paulossjunior.github.io/tutorial-agentes-claude/consulta-modelos.html): preços, nome completo, quando usar cada um, onde trocar e, agora, para que serve cada nível de esforço

**Mudou**

- [Escolha o modelo pelo tipo de tarefa](https://paulossjunior.github.io/tutorial-agentes-claude/escolher-modelo.html) ficou só com o caminho: escolher, testar, dar um modelo a cada agente e fazer a conta. Uma tabela de recomendação no lugar de duas
- "O que testamos" dessa página virou uma tabela, com o que não testamos em separado

### 1.20.1: cada assunto no seu lugar

31 de dezembro de 2026

**Mudou**

- "Este exemplo é SDD?" saiu do passo a passo do servidor da equipe e foi para [Conheça o SDD](https://paulossjunior.github.io/tutorial-agentes-claude/sdd.html#mural)
- Usar o OpenSpec com a equipe agora fica em [Spec Kit, com a equipe](https://paulossjunior.github.io/tutorial-agentes-claude/especificacao.html#openspec), a página de quem já montou a equipe
- SDD com o Pi: a lista de todos os comandos foi para o fim da página
- Boas práticas e a referência do Multica: a lista de links agora se chama "Tutoriais oficiais", como no resto do site

### 1.20.0: o roteiro com o curso inteiro

31 de dezembro de 2026

**Novo**

- [Roteiro](https://paulossjunior.github.io/tutorial-agentes-claude/roteiro.html): três linhas novas no mapa 3D e na lista, Especifique com SDD, Domine os agentes e Experimente o Pi. Cada uma diz o que ter antes e quando você chegou
- O mapa mostra quais linhas não dependem do Multica e podem ser a primeira
- Dois caminhos novos por objetivo: responder pelos seus documentos e conhecer outro agente

**Mudou**

- O servidor da equipe entrou no mapa. Antes, estava só na lista
- O SDD era uma estação da Equipe de Agentes e virou uma linha. Quem já tinha marcado a estação continua com ela concluída
- O botão "Continuar" segue a linha que você começou, e a contagem é por linha
- "Voltar ao roteiro" leva à linha de onde você veio

### 1.19.1: correções da auditoria

30 de dezembro de 2026

**Corrigido**

- Equipe com CrewAI e com LangChain: o programa recusa o parecer de um tester que não testou nada. Já montou a equipe? Copie de novo os arquivos `comum.py`, `provar.py`, `equipe_crewai.py` e `equipe_langgraph.py`
- Sete páginas de Domine os agentes e OpenSpec, do zero: mostram como baixar a pasta `~/curso`, para quem chega direto nelas
- OpenSpec, do zero: deixa claro que dá para fazer no próprio computador, com Mac ou Linux
- Desenhos 3D: o nome "Seu computador" voltou a aparecer, a palavra "aprovado" não fica mais atrás do bloco, e as fichas vazias da mesa ficaram legíveis

### 1.19.0: o grafo do LangChain e o fluxo do CrewAI em 3D

30 de dezembro de 2026

**Novo**

- [O grafo da equipe no LangGraph](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-langchain-3.html#desenho), em 3D e animado, com os doze passos e todos os desvios
- [O fluxo da equipe no CrewAI](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-crewai-3.html#desenho), com os mesmos passos e as diferenças
- Nos dois, a mesa da equipe mostra o que cada agente deixa e o que o próximo pega: é assim que eles conversam

### 1.18.0: fotos, desenhos 3D e economia por modelo

30 de dezembro de 2026

**Novo**

- Onze fotos do terminal em Domine os agentes, de execuções nossas, com os mesmos comandos das páginas
- Dois desenhos 3D animados: [a equipe por dentro](https://paulossjunior.github.io/tutorial-agentes-claude/orquestrar.html#desenho) e [cada agente com o seu modelo](https://paulossjunior.github.io/tutorial-agentes-claude/escolher-modelo.html#agentes), com as mensagens trocadas nos nossos testes
- [Quando usar Haiku, Sonnet, Opus e Fable](https://paulossjunior.github.io/tutorial-agentes-claude/consulta-modelos.html#uso), quando evitar cada um e uma dica para cada
- [Um modelo para cada agente](https://paulossjunior.github.io/tutorial-agentes-claude/escolher-modelo.html#agentes), no Claude Code, no CrewAI, no LangChain e no Multica
- [A conta da economia](https://paulossjunior.github.io/tutorial-agentes-claude/escolher-modelo.html#economia): a mesma tarefa com cinco combinações de modelos, de US$ 0,99 a US$ 0,03

### 1.17.1: Domine os agentes no Linux

30 de dezembro de 2026

**Corrigido**

- `rodar.py` não quebra mais em uma máquina em que o `git` ainda não sabe o seu nome
- As páginas com commit mostram como dizer o nome ao `git`
- A2A: com o servidor desligado, o cliente avisa em uma frase, em vez de mostrar um erro longo

**Testado**

- Os programas da seção rodaram no Ubuntu 24.04, com respostas simuladas no lugar do modelo. O A2A, que não usa modelo, rodou por inteiro

### 1.17.0: Domine os agentes

29 de dezembro de 2026

**Novo**

- Seção [Domine os agentes](https://paulossjunior.github.io/tutorial-agentes-claude/orquestrar.html), em nove partes. Cada uma tem um exercício que roda só com o Claude Code e mostra o que medimos
- Orquestração: a mesma tarefa com um agente, com dois e com uma equipe, e [vários ao mesmo tempo](https://paulossjunior.github.io/tutorial-agentes-claude/orquestrar-2.html), com uma fila que continua de onde parou
- [Escolha do modelo pelo tipo de tarefa](https://paulossjunior.github.io/tutorial-agentes-claude/escolher-modelo.html), com Haiku, Sonnet e Opus comparados
- [Avaliação](https://paulossjunior.github.io/tutorial-agentes-claude/avaliar.html), [segurança](https://paulossjunior.github.io/tutorial-agentes-claude/seguranca.html), [contexto e memória](https://paulossjunior.github.io/tutorial-agentes-claude/contexto.html), [ganchos e subagentes](https://paulossjunior.github.io/tutorial-agentes-claude/ganchos.html), [consulta a documentos](https://paulossjunior.github.io/tutorial-agentes-claude/documentos.html) e [A2A](https://paulossjunior.github.io/tutorial-agentes-claude/a2a.html)

**Corrigido**

- LangGraph: depois de uma pausa, ele recomeça o passo inteiro, e não a partir da linha do `interrupt`

### 1.16.0: SDD com o Pi

29 de dezembro de 2026

**Novo**

- [SDD com o Pi](https://paulossjunior.github.io/tutorial-agentes-claude/pi-sdd.html): constituição, especificação e arquitetura antes do código, só com recursos do Pi. O agente não escreve código nem roda comandos até você aprovar os textos
- Três fluxos prontos, e um comando para criar o seu, com as etapas que você quiser
- O pacote [`modelos/pi-sdd`](modelos/pi-sdd), com comandos inspirados no Spec Kit e no OpenSpec

**Mudou**

- Na seção do Pi, a aba "Pacote pronto" agora se chama "Pacotes"

### 1.15.0: Use um pacote da galeria do Pi

28 de dezembro de 2026

**Novo**

- [Use um pacote da galeria](https://paulossjunior.github.io/tutorial-agentes-claude/pi-galeria.html): instale um pacote pronto, que faz o Pi perguntar, com opções, em vez de adivinhar. Mostra também o que olhar antes de instalar um pacote de outra pessoa

**Mudou**

- A seção do Pi agora tem quatro abas: Tutorial, Exemplos, Pacote pronto e Crie o seu

### 1.14.0: Exemplos e um pacote para o Pi

28 de dezembro de 2026

**Novo**

- [Exemplos com o Pi](https://paulossjunior.github.io/tutorial-agentes-claude/pi-exemplos.html): cinco usos curtos, cada um com a tela. Perguntar sem deixar mexer em nada, comparar duas planilhas, corrigir um programa com teste, usar sem abrir a tela e fazer o Pi perguntar antes de apagar
- [Crie um pacote para o Pi](https://paulossjunior.github.io/tutorial-agentes-claude/pi-pacote.html): você monta, instala e remove um pacote pequeno, com um comando, uma ferramenta para o modelo e um pedido pronto
- A seção do Pi agora tem três abas: Tutorial, Exemplos e Crie um pacote

### 1.13.2: O plano recusado, e o mural no SDD

28 de dezembro de 2026

**Novo**

- [Atenda uma issue](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe-2.html#sdd) explica o que o exemplo do mural tem de SDD e o que falta
- "Responda ao plano nos comentários" mostra, em desenho e fotos, o caminho de quem não aprova: a equipe refaz o plano e pergunta de novo

**Mudou**

- "Conheça o SDD" e "OpenSpec, do zero" apontam para essa explicação e separam os dois murais do curso

### 1.13.1: O merge do mural, em fotos

28 de dezembro de 2026

**Mudou**

- [Atenda uma issue](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe-2.html#s7) termina com o merge do próprio exemplo: o pull request aceito e a issue fechada por ele. Antes, a foto era de outro teste

### 1.13.0: Uma seção para o SDD e uma entrega em fotos

28 de dezembro de 2026

**Novo**

- [Atenda uma issue](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe-2.html) mostra cada etapa em foto: o pedido, o plano, a aprovação, o pull request, o registro, a correção e o mural funcionando, com o aviso de erro antes e depois
- O exemplo está aberto no GitHub: a [conversa na issue](https://github.com/paulossjunior/mural/issues/1) e o [pull request](https://github.com/paulossjunior/mural/pull/2)

**Mudou**

- [Ligue o relógio da equipe](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe-3.html#s7) conta que a entrega e a correção foram testadas com um repositório de verdade no GitHub. As respostas do Claude ainda são simuladas
- [Especifique com SDD](https://paulossjunior.github.io/tutorial-agentes-claude/sdd.html) agora é uma seção própria: está no menu do topo de todas as páginas e na página inicial. Antes, chamava-se "Especificação primeiro" e ficava dentro de Equipe de Agentes. Os endereços são os mesmos

### 1.12.1: Uma seção para o Pi

28 de dezembro de 2026

**Mudou**

- [Experimente o Pi](https://paulossjunior.github.io/tutorial-agentes-claude/pi.html) agora é uma seção própria: está no menu do topo de todas as páginas e na página inicial. Antes, ficava dentro dos guias do Multica. O endereço é o mesmo

### 1.12.0: Experimente o Pi

28 de dezembro de 2026

**Novo**

- [Experimente o Pi](https://paulossjunior.github.io/tutorial-agentes-claude/pi.html): tutorial curto de um agente de código aberto para o terminal. Você transforma a anotação de uma reunião em lista de tarefas e cria o seu próprio comando. Traz quatro telas do Pi, a comparação com o Claude Code e o aviso de que o Pi não pede aprovação a cada ação

### 1.11.1: Especificação primeiro, testada no Linux

28 de dezembro de 2026

**Corrigido**

- O projeto de exemplo de [OpenSpec, do zero](https://paulossjunior.github.io/tutorial-agentes-claude/sdd-openspec.html) ganhou um `.gitignore`. Sem ele, a pasta `__pycache__`, criada pelos testes, entrava no commit

**Mudou**

- [OpenSpec, do zero](https://paulossjunior.github.io/tutorial-agentes-claude/sdd-openspec.html#testamos) e [Monte com plugins](https://paulossjunior.github.io/tutorial-agentes-claude/sdd-plugins.html#testamos) dizem o que rodou em um servidor Linux limpo, e o que ainda não

### 1.11.0: Especificação primeiro, com Spec Kit e OpenSpec

28 de dezembro de 2026

**Novo**

- [Conheça o SDD](https://paulossjunior.github.io/tutorial-agentes-claude/sdd.html): o que é Spec-Driven Development, os três níveis, o que dizem os críticos e quando não usar. Parte do artigo de Birgitta Böckeler, no site do Martin Fowler
- [OpenSpec, do zero](https://paulossjunior.github.io/tutorial-agentes-claude/sdd-openspec.html): duas mudanças em um projeto pequeno, com o resultado real de cada passo, e como entregar a especificação à equipe
- [OpenSpec ou Spec Kit?](https://paulossjunior.github.io/tutorial-agentes-claude/sdd-comparar.html): as diferenças, o que cada um gerou para o mesmo pedido e como escolher
- [Monte com plugins](https://paulossjunior.github.io/tutorial-agentes-claude/sdd-plugins.html): BMad Method por módulos, extensões do Spec Kit, regras do OpenSpec e outras oito ferramentas
- [Consulta da equipe](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-consulta.html#especificar) e [Padrões de projeto](https://paulossjunior.github.io/tutorial-agentes-claude/padroes.html#sdd) ganharam uma parte sobre especificação

**Mudou**

- "Especificação primeiro" agora é uma série de cinco partes. A página que já existia é a [parte 2](https://paulossjunior.github.io/tutorial-agentes-claude/especificacao.html), no mesmo endereço

**Corrigido**

- O `rastreio.py` não achava os requisitos quando o Spec Kit os numerava em português, como `RF-001`. Se você já copiou esse arquivo, copie de novo: `cd ~/curso && git pull && cp modelos/equipe/rastreio.py ~/equipe/`

### 1.10.0: Roteiro em 3D e equipes com três ferramentas

28 de dezembro de 2026

**Novo**

- O mapa do [roteiro](https://paulossjunior.github.io/tutorial-agentes-claude/roteiro.html) agora é em 3D. Você escolhe uma das quatro linhas, a câmera vai até ela, e o trem mostra o que você tem no fim de cada estação
- Dá para marcar a estação como concluída no próprio mapa. A marca é a mesma da lista
- O trem parte da sua próxima estação, se você já marcou alguma
- O [mapa de estudos](https://paulossjunior.github.io/tutorial-agentes-claude/) mostra que a equipe de agentes pode ser feita com CrewAI, LangChain ou Multica: são três ramos lado a lado, e o trem se divide em três

**Mudou**

- Quem quer uma ferramenta só não precisa mais passar pelo Multica no mapa. São 8 semanas com Multica, 11 com CrewAI ou 12 com LangChain. Com as três, continuam 16

**Continua igual**

- Tocar em uma estação abre a página dela, e o botão "Ver o mapa inteiro" mostra o mapa plano de sempre

### 1.9.0: Mapa de estudos em 3D

28 de dezembro de 2026

**Novo**

- O [mapa de estudos](https://paulossjunior.github.io/tutorial-agentes-claude/) agora é em 3D, com um trem que mostra o projeto de cada etapa e quando avançar
- Você escolhe o caminho: CrewAI e LangChain, só um dos dois ou só o servidor. O mapa destaca as etapas e mostra o total de semanas. Quando o caminho tem os dois frameworks, o trem se divide na etapa 3 e se junta na 6

**Continua igual**

- Tocar em uma estação leva aos cursos dela, e o seu progresso continua marcado

### 1.8.1: Títulos que não se repetem

28 de dezembro de 2026

**Corrigido**

- A parte 3 do servidor da equipe agora se chama [Ligue o relógio da equipe](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe-3.html). Antes, tinha o mesmo título da [parada 11](https://paulossjunior.github.io/tutorial-agentes-claude/parada-11.html) do Multica

### 1.8.0: Páginas mais curtas de MCP e de rastros

28 de dezembro de 2026

**Novo**

- [Ligue o MCP à sua equipe](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-ligar.html): a segurança vem primeiro, e você lê só a parte da sua ferramenta. [Conheça o MCP](https://paulossjunior.github.io/tutorial-agentes-claude/mcp.html) ficou com o que é, quando usar e o teste sem custo
- [Guia: rastros com o LangSmith](https://paulossjunior.github.io/tutorial-agentes-claude/langsmith.html), irmão do guia do Langfuse
- [Rastreie problemas](https://paulossjunior.github.io/tutorial-agentes-claude/otimizar-2.html) mostra um rastro sem conta, ajuda a escolher entre Langfuse, LangSmith e o quadro do Multica, e ensina a achar a causa. Agora serve para qualquer um deles

**Mudou**

- MCP passou de cinco para seis partes. Nenhum passo mudou: quem já fez não precisa refazer
- Links antigos para as seções que mudaram de página levam ao lugar novo

### 1.7.0: Consulta da equipe e o trem animado

28 de dezembro de 2026

**Novo**

- [Consulta da equipe](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-consulta.html) reúne o que estava espalhado: palavras que a equipe entende, etiquetas, comandos, linhas do `.env`, nomes dos papéis, pastas, portas, limites, colunas do quadro e o significado de cada palavra
- A página está no menu de Equipe de Agentes, no mapa de estudos e no roteiro
- O desenho da linha de metrô, na abertura do [tutorial](https://paulossjunior.github.io/tutorial-agentes-claude/tutorial.html), agora é animado e em 3D: o trem para em cada estação e mostra um exemplo do que acontece ali

**Corrigido**

- Os desenhos animados mantêm o ritmo quando o navegador está lento

### 1.6.2: Mapa de estudos mais claro

27 de dezembro de 2026

- O [mapa das sete etapas](https://paulossjunior.github.io/tutorial-agentes-claude/) diz que você pode fazer CrewAI e LangChain ou escolher um
- Uma linha tracejada mostra o atalho da etapa 2 para a 6, para quem só quer o servidor
- Os trechos comuns aos dois caminhos ficaram azuis. Antes, tinham a cor do CrewAI
- A etapa 6 se chama Servidor com Multica, para não ser confundida com o Servidor da equipe

### 1.6.1: Tutoriais oficiais nas páginas que faltavam

27 de dezembro de 2026

- Mais 13 páginas terminam com os tutoriais oficiais do que ensinam: as quatro de [MCP](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-2.html) que faltavam, as três de [otimização](https://paulossjunior.github.io/tutorial-agentes-claude/otimizar.html), [Padrões de projeto](https://paulossjunior.github.io/tutorial-agentes-claude/padroes.html), [Especificação primeiro](https://paulossjunior.github.io/tutorial-agentes-claude/especificacao.html), [Prepare-se](https://paulossjunior.github.io/tutorial-agentes-claude/preparo.html), [Guias](https://paulossjunior.github.io/tutorial-agentes-claude/guias.html), [Explicação](https://paulossjunior.github.io/tutorial-agentes-claude/explicacao.html) e [Encerre e limpe](https://paulossjunior.github.io/tutorial-agentes-claude/limpeza.html)
- Os links do Code Mode, da chamada programática de ferramentas e do aplicativo do Multica agora abrem em português

### 1.6.0: Onde você conversa com a equipe

27 de dezembro de 2026

**Novo**

- [Monte uma equipe](https://paulossjunior.github.io/tutorial-agentes-claude/equipe.html#conversa) compara os cinco caminhos: onde você pede, aprova o plano e pede correção em cada um
- A parte 3 do CrewAI, do LangChain e do Multica diz onde a conversa acontece e leva à comparação

**Corrigido**

- Monte uma equipe e o roteiro diziam que a equipe no Multica procura issues sozinha. Quem faz isso é o agente único da parada 11; a equipe começa por um cartão no quadro

### 1.5.0: Migalha de pão e correções da auditoria

27 de dezembro de 2026

**Novo**

- Todas as páginas, menos a primeira, mostram no topo o caminho desde o Mapa de estudos. Cada nível é um link

**Corrigido**

- [Leve para o servidor](https://paulossjunior.github.io/tutorial-agentes-claude/servidor.html): quem levava o servidor da equipe parava em `Falta a linha EQUIPE no .env`. A página agora manda escrever as duas linhas de novo e desligar o relógio antes de fazer o pacote
- [Monte uma equipe](https://paulossjunior.github.io/tutorial-agentes-claude/equipe.html#s4) e o roteiro diziam para concluir as paradas 1 a 8 em qualquer caso. Para CrewAI e LangChain, bastam 1, 2, 3 e 6
- [Encerre e limpe](https://paulossjunior.github.io/tutorial-agentes-claude/limpeza.html) agora inclui a equipe de agentes, a chave da API e a do LangSmith

### 1.4.0: Desenhos dos projetos com CrewAI e LangChain

27 de dezembro de 2026

**Novo**

- Desenho animado do projeto na primeira parte do [CrewAI](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-crewai.html#s1) e do [LangChain](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-langchain.html#s1): da issue ao pull request, com 16 exemplos de mensagens em cada um
- [Monte uma equipe](https://paulossjunior.github.io/tutorial-agentes-claude/equipe.html#s3) reúne os links dos quatro desenhos

**Corrigido**

- Desenhos animados: em telas médias, como a do tablet, a contagem de mensagens saía da caixa

### 1.3.0: Desenho do servidor com o Multica

27 de dezembro de 2026

**Novo**

- [O caminho de um pedido](https://paulossjunior.github.io/tutorial-agentes-claude/explicacao.html#desenho): desenho animado da arquitetura com o Multica, com os mesmos elementos do servidor da equipe e 21 exemplos de mensagens. Mostra a conversa pelos comentários da issue

### 1.2.0: Servidor para CrewAI e LangChain

27 de dezembro de 2026

**Novo**

- [Como o servidor da equipe funciona](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe.html): desenho da arquitetura no estilo C4, em 3D e animado, com 21 exemplos de mensagens entre as peças
- Tutorial do servidor em três partes: [preparar](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe-1.html), [atender uma issue](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe-2.html) e [ligar o relógio](https://paulossjunior.github.io/tutorial-agentes-claude/servidor-equipe-3.html). A conversa com a equipe acontece nos comentários da issue
- Programas do plantão, em [`modelos/equipe/`](modelos/equipe): `plantao.py`, `turno_crewai.py`, `turno_langchain.py` e as fichas do systemd

**Corrigido**

- Equipe com LangChain: ao aprovar o plano de uma issue depois de planejar outra, o código ia para a branch da última. Agora o programa volta à branch certa. Quem já montou a equipe pode copiar o [`equipe_langgraph.py`](modelos/equipe/equipe_langgraph.py) de novo

### 1.1.6: Tutoriais oficiais em cada página

27 de dezembro de 2026

**Mudado**

- As equipes com [CrewAI](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-crewai.html#oficiais), [LangChain](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-langchain.html#oficiais) e [Multica](https://paulossjunior.github.io/tutorial-agentes-claude/equipe-multica.html#oficiais), as onze paradas e outras páginas que não tinham agora terminam com os tutoriais oficiais da ferramenta, em português quando existe

### 1.1.5: Uma página para escolher

27 de dezembro de 2026

**Mudado**

- A decisão entre chamada direta, Code Mode e PTC e todas as medidas de tokens agora ficam em uma página só: [Escolha entre os três](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-5.html). Antes, estavam em três páginas, com números repetidos
- As páginas de [Code Mode](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-3.html) e de [PTC](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-4.html) dizem em poucas linhas quando usar e levam à página de escolha. Os comandos são os mesmos

### 1.1.4: Guia do Langfuse no lugar certo

27 de dezembro de 2026

**Mudado**

- O guia [Veja os rastros com o Langfuse](https://paulossjunior.github.io/tutorial-agentes-claude/langfuse.html) saiu dos Guias do Multica e virou uma página de Equipe de Agentes, porque serve ao CrewAI e ao LangChain. Os doze passos são os mesmos, agora separados por etapa, e o endereço antigo leva ao novo

### 1.1.3: Tudo do Multica em um lugar

27 de dezembro de 2026

**Mudado**

- Guias, Referência e Explicação saíram do menu principal e agora ficam dentro de [Automatize com Multica](https://paulossjunior.github.io/tutorial-agentes-claude/tutorial.html), ao lado do tutorial. São todos sobre o mesmo servidor
- A seção Avançado agora se chama [Equipe de Agentes](https://paulossjunior.github.io/tutorial-agentes-claude/equipe.html)
- A página de guias agora se chama [Guias do Multica](https://paulossjunior.github.io/tutorial-agentes-claude/guias.html)
- A página inicial mostra as duas seções, com os atalhos de cada uma. Todos os endereços são os mesmos

### 1.1.2: Nome do tutorial

27 de dezembro de 2026

**Mudado**

- O link "Tutorial" do menu agora se chama [Automatize com Multica](https://paulossjunior.github.io/tutorial-agentes-claude/tutorial.html), que diz qual é o assunto. O endereço e as onze paradas são os mesmos

### 1.1.1: Langfuse no mapa de estudos

27 de dezembro de 2026

**Mudado**

- No [projeto final do mapa de estudos](https://paulossjunior.github.io/tutorial-agentes-claude/#projeto-final), o curso Intro to LangSmith deu lugar à [Langfuse Academy](https://langfuse.com/academy) e ao guia para [rodar o Langfuse no seu computador](https://paulossjunior.github.io/tutorial-agentes-claude/langfuse.html)

### 1.1.0: Ferramentas com MCP

27 de dezembro de 2026

**Adicionado**

- [Ferramentas com MCP](https://paulossjunior.github.io/tutorial-agentes-claude/mcp.html): um servidor usado por LangChain, CrewAI e Multica, com lista de tutoriais oficiais
- [Chamadas MCP no Langfuse](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-2.html), com fotos dos três
- [Code Mode](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-3.html): quando usar e quando não usar, com medições
- [PTC](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-4.html), o Code Mode da API do Claude, nos cinco passos do tutorial oficial
- [Comparação](https://paulossjunior.github.io/tutorial-agentes-claude/mcp-5.html) de código e de tokens entre chamada direta, Code Mode e PTC
- [Padrões de projeto para ferramentas](https://paulossjunior.github.io/tutorial-agentes-claude/padroes.html#s4), com MCP
- Opções `--mcp` e `--codigo` e os comandos `ptc` e `comparar` no simulador
- Estação "Ligue ferramentas" no [roteiro](https://paulossjunior.github.io/tutorial-agentes-claude/roteiro.html)

### 1.0.0: Rastros no seu computador

27 de dezembro de 2026

**Adicionado**

- Guia [Ver os rastros no seu computador, com o Langfuse](https://paulossjunior.github.io/tutorial-agentes-claude/langfuse.html), com fotos. O simulador envia os rastros ao destino do `.env` com `--enviar`, e avisa se eles não chegam ([`15acbd7`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/15acbd7)) ([`79233b9`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/79233b9))
- Opção `--sem-erro` no simulador, para pular o erro de propósito ([`e70814c`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/e70814c))
- Número da versão no rodapé de todas as páginas, com link para este histórico
- Histórico de mudanças no README ([`ca21287`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/ca21287))

### 0.9.0: Fotos, erros comuns e simulação

27 de dezembro de 2026

**Adicionado**

- [Simulação do LangSmith](https://paulossjunior.github.io/tutorial-agentes-claude/otimizar-2.html#simulacao), sem conta e sem custo, para LangChain e CrewAI ([`6489d28`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/6489d28))
- Tabelas "Se der errado" nas paradas e guia do [aplicativo do Multica](https://paulossjunior.github.io/tutorial-agentes-claude/guias.html#aplicativo) ([`3de5020`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/3de5020))
- Fotos de tela nas paradas 6 a 11 ([`a2aaeda`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/a2aaeda))

**Corrigido**

- CrewAI: o exercício do erro parava antes de criar o rastro, e o trecho com erro ia sem a entrada ([`6489d28`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/6489d28))

### 0.8.0: Correções pela issue

27 de dezembro de 2026

**Mudado**

- Um comentário seu na issue já chama o agente, sem trocar a etiqueta ([`3b944fb`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/3b944fb))
- As correções são pedidas na issue, e não no pull request, para a conversa ficar em um lugar só ([`d6412bc`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/d6412bc))
- O menu acompanha a rolagem e vira um botão no celular ([`c5ddaf5`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/c5ddaf5))
- A parada 10 diz o que se faz no GitHub e o que se faz no terminal ([`713a6be`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/713a6be))
- Alerta para usar o token restrito, e não o login pelo navegador ([`de7f23c`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/de7f23c))

**Corrigido**

- O envio da branch pelo agente falhava na primeira tentativa ([`c5ddaf5`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/c5ddaf5))
- A issue nova demorava a entrar na lista; o tutorial agora espera dez segundos antes de chamar o agente ([`8011ec2`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/8011ec2))

### 0.7.0: Primeiro no seu computador

27 de dezembro de 2026

**Adicionado**

- Caminho local: tudo roda primeiro em uma máquina virtual no seu computador e depois vai para um [servidor alugado](https://paulossjunior.github.io/tutorial-agentes-claude/servidor.html) ([`16ba768`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/16ba768))

**Corrigido**

- Multipass: foto da máquina, liberação de espaço e entrega da chave, conforme o teste em um Mac ([`0cbc18e`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/0cbc18e)) ([`713a6be`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/713a6be))

### 0.6.0: Roteiro

27 de dezembro de 2026

**Adicionado**

- [Roteiro](https://paulossjunior.github.io/tutorial-agentes-claude/roteiro.html) que liga Tutorial, Guias e Avançado, com mapa ilustrado e progresso ([`de823cd`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/de823cd)) ([`a2c3e27`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/a2c3e27))

### 0.5.0: Seção Avançado

27 de dezembro de 2026

**Adicionado**

- Tutoriais completos da equipe em CrewAI, LangChain e Multica, com todos os prompts, e seção de otimização ([`fce0299`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/fce0299))
- Seção [Avançado](https://paulossjunior.github.io/tutorial-agentes-claude/equipe.html): equipe de nove agentes, padrões de projeto, especificação primeiro e boas práticas ([`85460d1`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/85460d1))

### 0.4.0: Preparação e correções

27 de dezembro de 2026

**Adicionado**

- [Preparação](https://paulossjunior.github.io/tutorial-agentes-claude/preparo.html) para iniciantes, parada sobre correções e guias de issues, correção e custos ([`eb763c7`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/eb763c7))

### 0.3.0: Site novo

26 de dezembro de 2026

**Adicionado**

- Página de limpeza: pausar o agente, revogar o token e apagar o servidor ([`100ebc7`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/100ebc7))

**Mudado**

- Site dividido em tutorial, guias, referência e explicação, seguindo o Diátaxis ([`31a6d72`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/31a6d72))
- Visual claro com o Fluent 2 da Microsoft, botão de tema escuro e uma página por parada ([`100ebc7`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/100ebc7))

### 0.2.0: Busca periódica

26 de dezembro de 2026

**Adicionado**

- Tutorial da busca periódica: o Multica procura tarefas novas no GitHub em horários marcados ([`dc10254`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/dc10254))
- Descrição do servidor mínimo e comandos de instalação no Ubuntu ([`dc10254`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/dc10254))

### 0.1.0: Primeira versão

25 de dezembro de 2026

**Adicionado**

- Mapa de estudos com fontes oficiais e tutorial do servidor que transforma issues em pull requests ([`0251fbe`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/0251fbe))
- Arquivos de modelo ligados ao tutorial ([`18198fa`](https://github.com/paulossjunior/tutorial-agentes-claude/commit/18198fa))
