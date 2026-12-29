// SDD no Pi: com a pasta specs/ no projeto, o agente só escreve código depois
// que você aprova os textos do fluxo. Os fluxos ficam em fluxos.json, neste
// pacote, ou em specs/fluxos.json, no seu projeto.
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Etapa com arquivo: o agente escreve o texto, e você aprova. A última não tem arquivo: libera o código.
// exige "requisitos": o texto precisa ter ### FR-001. exige "cobertura": precisa citar todos eles.
// marcar: o agente pode marcar as caixas [x]. fica: o texto continua no lugar depois de arquivar.
type Etapa = { comando: string; arquivo?: string; exige?: "requisitos" | "cobertura"; marcar?: boolean; fica?: boolean };
type Andamento = { constituicao?: string; fluxo?: string; nome?: string; marcas?: Record<string, string> };
type Estado = { fluxo: string; etapas: Etapa[]; atual: number; etapa: Etapa; nome?: string };

const fluxosDoProjeto = (cwd: string) => join(pasta(cwd), "fluxos.json");
const NOME = /^[\w-]+$/;
const pasta = (cwd: string) => join(cwd, "specs");
const registro = (cwd: string) => join(pasta(cwd), "andamento.json");
const constituicao = (cwd: string) => join(pasta(cwd), "constituicao.md");
const caminho = (cwd: string, nome: string, arquivo: string) => join(pasta(cwd), nome, arquivo);

function ler(arquivo: string): string | undefined {
  try {
    return readFileSync(arquivo, "utf8");
  } catch {
    return undefined;
  }
}

// Marcar uma caixa não conta como mudança. Qualquer outra letra conta.
function marca(texto: string): string {
  return createHash("sha256").update(texto.replace(/^(\s*- )\[[ xX]\]/gm, "$1[ ]")).digest("hex");
}

function lerFluxos(cwd: string): Record<string, Etapa[]> {
  const doPacote = join(dirname(fileURLToPath(import.meta.url)), "..", "fluxos.json");
  const doProjeto = fluxosDoProjeto(cwd);
  return validar(JSON.parse(readFileSync(existsSync(doProjeto) ? doProjeto : doPacote, "utf8")));
}

function validar(fluxos: Record<string, Etapa[]>): Record<string, Etapa[]> {
  if (!Object.keys(fluxos).length) throw new Error("nenhum fluxo definido");
  for (const [fluxo, etapas] of Object.entries(fluxos)) {
    const textos = Array.isArray(etapas) ? etapas.slice(0, -1).map((e) => e.arquivo ?? "") : [];
    if (!textos.length || textos.some((t) => !/^[\w-]+\.md$/.test(t)) || new Set(textos).size < textos.length) {
      throw new Error(`fluxo "${fluxo}": cada etapa antes da última precisa de um arquivo .md diferente`);
    }
    if (etapas.at(-1)?.arquivo) throw new Error(`fluxo "${fluxo}": a última etapa não pode ter arquivo, porque ela libera o código`);
    if (etapas.some((e) => !NOME.test(e.comando ?? ""))) throw new Error(`fluxo "${fluxo}": falta o comando de uma etapa`);
  }
  return fluxos;
}

function lerAndamento(cwd: string): Andamento {
  try {
    return JSON.parse(ler(registro(cwd)) ?? "{}");
  } catch {
    return {};
  }
}

// A constituição só vale depois de aprovada. Se mudar, precisa de nova aprovação.
function lerConstituicao(cwd: string): { texto?: string; vale: boolean } {
  const texto = ler(constituicao(cwd));
  return { texto, vale: texto !== undefined && marca(texto) === lerAndamento(cwd).constituicao };
}

// Em que etapa o projeto está: a primeira cujo texto não foi aprovado ou mudou depois da aprovação.
function lerEstado(cwd: string): Estado {
  const fluxos = lerFluxos(cwd);
  const a = lerAndamento(cwd);
  const conhecido = a.fluxo !== undefined && Object.hasOwn(fluxos, a.fluxo);
  const fluxo = conhecido ? a.fluxo! : Object.keys(fluxos)[0];
  const etapas = fluxos[fluxo];
  const atual = etapas.findIndex((e) => {
    if (!e.arquivo) return true;
    const texto = conhecido && a.nome ? ler(caminho(cwd, a.nome, e.arquivo)) : undefined;
    return texto === undefined || marca(texto) !== a.marcas?.[e.arquivo];
  });
  return { fluxo, etapas, atual, etapa: etapas[atual], nome: atual > 0 ? a.nome : undefined };
}

function requisitos(cwd: string, nome: string, etapas: Etapa[]): string[] {
  const textos = etapas.filter((e) => e.exige === "requisitos").map((e) => ler(caminho(cwd, nome, e.arquivo!)) ?? "");
  return [...new Set([...textos.join("\n").matchAll(/^###\s+(FR-\d+)/gm)].map((m) => m[1]))];
}

// Dos requisitos, quais não aparecem no texto. Aceita FR-001 e fr_001.
function faltam(lista: string[], texto: string): string[] {
  return lista.filter((fr) => !new RegExp(fr.replace("-", "[-_]") + "(?!\\d)", "i").test(texto));
}

// Junta o conteúdo dos arquivos de teste do projeto.
function testes(dir: string, raiz = dir): string {
  let tudo = "";
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (item.name.startsWith(".") || ["node_modules", "specs", "__pycache__"].includes(item.name)) continue;
    const alvo = join(dir, item.name);
    if (item.isDirectory()) tudo += testes(alvo, raiz);
    else if (item.isFile() && /test/i.test(relative(raiz, alvo))) tudo += readFileSync(alvo, "utf8");
  }
  return tudo;
}

// Devolve o motivo para barrar uma ação do agente, ou undefined para deixar passar.
function barrar(cwd: string, ferramenta: string, entrada: { path?: unknown }): string | undefined {
  if (!existsSync(pasta(cwd)) || !["write", "edit", "bash"].includes(ferramenta)) return;
  let estado: Estado;
  try {
    estado = lerEstado(cwd);
  } catch (e) {
    return `SDD: specs/fluxos.json tem um erro, ${(e as Error).message}. Só a pessoa pode corrigir.`;
  }
  const { etapa, etapas, nome } = estado;
  const alvo = resolve(cwd, String(entrada.path ?? ""));
  if (!etapa.arquivo) {
    if (ferramenta === "bash" || !alvo.toLowerCase().startsWith(pasta(cwd).toLowerCase() + sep)) return;
    if (ferramenta === "edit" && etapas.some((e) => e.marcar && alvo === caminho(cwd, nome!, e.arquivo!))) return;
    return "SDD: os textos aprovados não mudam. Peça à pessoa para usar /sdd-voltar.";
  }
  const permitido = `specs/${nome ?? "<nome>"}/${etapa.arquivo}`;
  if (ferramenta === "bash") return `SDD: comandos só na última etapa. Leia com read. Agora, escreva só ${permitido}`;
  if (nome && alvo === caminho(cwd, nome, etapa.arquivo)) return;
  if (!nome) {
    const [dir, arquivo, ...resto] = relative(pasta(cwd), alvo).split(sep);
    if (dir === "constituicao.md" && !arquivo) return;
    if (NOME.test(dir) && dir !== "arquivo" && arquivo === etapa.arquivo && !resto.length) return;
  }
  return `SDD: código bloqueado. Nesta etapa, escreva só ${permitido}`;
}

function mostrar(ctx: ExtensionContext) {
  if (!ctx.hasUI) return;
  if (!existsSync(pasta(ctx.cwd))) return ctx.ui.setStatus("sdd", undefined);
  try {
    const { atual, etapas, etapa, nome } = lerEstado(ctx.cwd);
    const codigo = etapa.arquivo ? "código bloqueado" : "código liberado";
    ctx.ui.setStatus("sdd", `SDD ${atual + 1} de ${etapas.length}: /${etapa.comando}${nome ? ` ${nome}` : ""} (${codigo})`);
  } catch (e) {
    ctx.ui.setStatus("sdd", `SDD com erro: ${(e as Error).message}`);
  }
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_evento, ctx) => mostrar(ctx));
  pi.on("agent_end", (_evento, ctx) => mostrar(ctx));
  pi.on("tool_call", (evento, ctx) => {
    const reason = barrar(ctx.cwd, evento.toolName, evento.input as { path?: unknown });
    return reason ? { block: true, reason } : undefined;
  });

  // A constituição aprovada entra em todo pedido, até nos comandos que você criar.
  pi.on("before_agent_start", (evento, ctx) => {
    const { texto, vale } = lerConstituicao(ctx.cwd);
    if (!vale) return;
    return { systemPrompt: `${evento.systemPrompt}\n\n<constituicao>\nRegras deste projeto, aprovadas pela pessoa. Valem em toda etapa. Se um pedido contrariar uma delas, avise.\n\n${texto}\n</constituicao>` };
  });

  // Só a pessoa usa estes comandos. O modelo não consegue chamá-los.
  function comando(nome: string, description: string, acao: (args: string, ctx: ExtensionContext) => Promise<void> | void) {
    pi.registerCommand(nome, {
      description,
      handler: async (args, ctx) => {
        if (!ctx.hasUI) return;
        try {
          if (!existsSync(pasta(ctx.cwd))) throw new Error("Crie a pasta specs/ para usar o SDD neste projeto");
          await acao(args.trim(), ctx);
        } catch (e) {
          ctx.ui.notify((e as Error).message, "error");
        }
        mostrar(ctx);
      },
    });
  }
  const gravar = (ctx: ExtensionContext, a: Andamento) => {
    const { constituicao } = lerAndamento(ctx.cwd);
    writeFileSync(registro(ctx.cwd), JSON.stringify({ constituicao, ...a }, null, 2) + "\n");
  };

  comando("sdd-aprovar", "SDD: aprova o texto da etapa atual ou a constituição", async (nome, ctx) => {
    const lei = lerConstituicao(ctx.cwd);
    if (nome === "constituicao") {
      if (lei.texto === undefined) throw new Error("Falta specs/constituicao.md. Use /sdd-constituicao");
      if (!(await ctx.ui.confirm("Aprovar specs/constituicao.md?", "As regras valem para o projeto inteiro. Você leu o texto?"))) return;
      gravar(ctx, { ...lerAndamento(ctx.cwd), constituicao: marca(lei.texto) });
      return ctx.ui.notify("Constituição aprovada. Ela entra em todos os pedidos deste projeto.", "info");
    }
    if (lei.texto !== undefined && !lei.vale) throw new Error("A constituição mudou. Use /sdd-aprovar constituicao antes");
    const { fluxo, etapas, etapa, atual, nome: aberto } = lerEstado(ctx.cwd);
    if (!NOME.test(nome)) throw new Error("Use /sdd-aprovar <nome>, com o nome de uma pasta de specs/");
    if (aberto && aberto !== nome) throw new Error(`${aberto} está em andamento. Arquive ou use /sdd-voltar antes`);
    if (!etapa.arquivo) throw new Error(`Tudo aprovado. Use /${etapa.comando} ${nome}`);
    const texto = ler(caminho(ctx.cwd, nome, etapa.arquivo));
    if (texto === undefined) throw new Error(`Falta specs/${nome}/${etapa.arquivo}. Use /${etapa.comando} ${nome}`);
    const duvidas = texto.split("\n").filter((linha) => linha.includes("[DÚVIDA]"));
    if (duvidas.length) throw new Error(`Responda antes de aprovar:\n${duvidas.join("\n")}`);
    const lista = requisitos(ctx.cwd, nome, etapas);
    if (etapa.exige === "requisitos" && !lista.length) throw new Error("Nenhum requisito no formato ### FR-001");
    const fora = etapa.exige === "cobertura" ? faltam(lista, texto) : [];
    if (fora.length) throw new Error(`O texto não trata de: ${fora.join(", ")}`);

    const conta = lista.length ? `Requisitos: ${lista.join(", ")}. ` : "";
    if (!(await ctx.ui.confirm(`Aprovar specs/${nome}/${etapa.arquivo}?`, `${conta}Você leu o texto?`))) return;
    const marcas = atual > 0 ? lerAndamento(ctx.cwd).marcas : {};
    gravar(ctx, { fluxo, nome, marcas: { ...marcas, [etapa.arquivo]: marca(texto) } });
    ctx.ui.notify(`Aprovado. A próxima etapa já está escrita abaixo.`, "info");
    ctx.ui.setEditorText(`/${etapas[atual + 1].comando} ${nome} `);
  });

  comando("sdd-voltar", "SDD: desfaz a última aprovação, para mudar o texto", async (_args, ctx) => {
    const { etapas, atual, nome } = lerEstado(ctx.cwd);
    if (!nome) throw new Error("Nada foi aprovado ainda");
    const anterior = etapas[atual - 1];
    if (!(await ctx.ui.confirm(`Voltar para /${anterior.comando}?`, "O código fica bloqueado até você aprovar de novo."))) return;
    const a = lerAndamento(ctx.cwd);
    for (const e of etapas.slice(atual - 1)) if (e.arquivo) delete a.marcas![e.arquivo];
    gravar(ctx, a);
  });

  comando("sdd-fluxo", "SDD: mostra as etapas ou troca de fluxo", (novo, ctx) => {
    const fluxos = lerFluxos(ctx.cwd);
    if (novo) {
      if (!Object.hasOwn(fluxos, novo)) throw new Error(`Fluxos que existem: ${Object.keys(fluxos).join(", ")}`);
      if (lerEstado(ctx.cwd).nome) throw new Error("Há uma mudança em andamento. Arquive ou use /sdd-voltar antes");
      gravar(ctx, { fluxo: novo });
    }
    const { fluxo, etapas, atual } = lerEstado(ctx.cwd);
    const existe = new Set(pi.getCommands().map((c) => c.name));
    const linhas = etapas.map((e, i) => {
      const sinal = i < atual ? "✓" : i === atual ? "→" : " ";
      return `${sinal} ${i + 1}. /${e.comando}  ${e.arquivo ?? "código"}${existe.has(e.comando) ? "" : "  (comando não encontrado)"}`;
    });
    const { texto, vale } = lerConstituicao(ctx.cwd);
    const lei = vale ? "aprovada" : texto === undefined ? "não há" : "falta aprovar";
    ctx.ui.notify(`Fluxo ${fluxo}\n${linhas.join("\n")}\nConstituição: ${lei}\nFluxos: ${Object.keys(fluxos).join(", ")}`, "info");
  });

  // Exemplo: /sdd-criar-fluxo telas sdd-especificar sdd-desenhar:telas.md sdd-construir
  comando("sdd-criar-fluxo", "SDD: cria um fluxo, com as etapas na ordem", async (args, ctx) => {
    const [nome, ...passos] = args.split(/\s+/);
    if (!NOME.test(nome) || passos.length < 2) {
      throw new Error("Use /sdd-criar-fluxo <nome> <etapas>. Etapa nova: comando:arquivo.md. A última é a que escreve o código");
    }
    const fluxos = lerFluxos(ctx.cwd);
    if (Object.hasOwn(fluxos, nome)) throw new Error(`O fluxo ${nome} já existe. Para mudar, edite specs/fluxos.json`);
    const conhecidas = Object.values(fluxos).flat();
    const etapas = passos.map((passo): Etapa => {
      const [comando, arquivo] = passo.split(":");
      if (arquivo) return { comando, arquivo };
      return conhecidas.find((e) => e.comando === comando) ?? { comando };
    });
    const todos = validar({ ...fluxos, [nome]: etapas });
    const existe = new Set(pi.getCommands().map((c) => c.name));
    const novos = etapas.filter((e) => !existe.has(e.comando));
    const lista = etapas.map((e) => `/${e.comando}`).join(" → ");
    const aviso = novos.length ? ` Comandos novos: ${novos.map((e) => `/${e.comando}`).join(", ")}.` : "";
    if (!(await ctx.ui.confirm(`Criar o fluxo ${nome}?`, `${lista}.${aviso}`))) return;

    writeFileSync(fluxosDoProjeto(ctx.cwd), JSON.stringify(todos, null, 2) + "\n");
    const criados: string[] = [];
    for (const e of novos) {
      const pedido = join(ctx.cwd, ".pi", "prompts", `${e.comando}.md`);
      if (existsSync(pedido)) continue;
      mkdirSync(dirname(pedido), { recursive: true });
      const tarefa = e.arquivo
        ? `Escreva \`specs/$1/${e.arquivo}\`. O que eu quero: \${@:2}\n\nAntes, leia os outros textos de \`specs/$1/\`. O que faltar vira [DÚVIDA]. Escreva só esse arquivo. Não escreva código.\n\nO texto precisa ter:\n- (complete aqui)`
        : "Construa o que está nos textos de `specs/$1/`. Eles já foram aprovados e não podem mudar.\n\n- (complete aqui)";
      writeFileSync(pedido, `---\ndescription: "SDD: ${e.arquivo ?? "código"}"\nargument-hint: "<nome>"\n---\n${tarefa}\n`);
      criados.push(relative(ctx.cwd, pedido));
    }
    const depois = criados.length ? `\nComplete ${criados.join(", ")} e abra o Pi de novo.` : "";
    ctx.ui.notify(`Fluxo criado. Para usar: /sdd-fluxo ${nome}${depois}`, "info");
  });

  comando("sdd-arquivar", "SDD: guarda o histórico e fecha a mudança", async (_args, ctx) => {
    const { fluxo, etapas, etapa, nome } = lerEstado(ctx.cwd);
    if (etapa.arquivo || !nome) throw new Error("Só dá para arquivar depois de construir");
    const textos = etapas.filter((e) => e.arquivo);
    const abertas = textos.filter((e) => e.marcar).flatMap((e) => ler(caminho(ctx.cwd, nome, e.arquivo!))!.match(/^\s*- \[ \]/gm) ?? []);
    const semTeste = faltam(requisitos(ctx.cwd, nome, etapas), testes(ctx.cwd));
    const avisos = [
      semTeste.length ? `Sem teste com o código: ${semTeste.join(", ")}.` : "Nenhum requisito sem teste.",
      abertas.length ? `Tarefas abertas: ${abertas.length}.` : "",
    ];
    if (!(await ctx.ui.confirm(`Arquivar ${nome}?`, avisos.join(" ").trim()))) return;
    const base = join(pasta(ctx.cwd), "arquivo", `${new Date().toISOString().slice(0, 10)}-${nome}`);
    let destino = base;
    for (let i = 2; existsSync(destino); i++) destino = `${base}-${i}`;
    mkdirSync(destino, { recursive: true });
    for (const e of textos) copyFileSync(caminho(ctx.cwd, nome, e.arquivo!), join(destino, e.arquivo!));
    for (const e of textos) if (!e.fica) rmSync(caminho(ctx.cwd, nome, e.arquivo!));
    gravar(ctx, { fluxo });
    ctx.ui.notify(`Arquivado em ${relative(ctx.cwd, destino)}`, "info");
  });
}
