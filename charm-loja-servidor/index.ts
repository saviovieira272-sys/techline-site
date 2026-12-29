// Loja Charm Jóias: catálogo, frete, pedidos, pagamento e painel. Única porta para o banco (esquema charm).
import postgres from "npm:postgres@3";
const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { max: 3, idle_timeout: 20, prepare: false });
type J = Record<string, any>;
class Erro extends Error { constructor(m: string, public cod = 400) { super(m); } }

const cab = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type,x-sessao", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "X-Content-Type-Options": "nosniff" };
const sai = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...cab, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const te = new TextEncoder(), hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sorteia = (n = 24) => hex(crypto.getRandomValues(new Uint8Array(n))), resumo = async (t: string) => hex(await crypto.subtle.digest("SHA-256", te.encode(t)));
async function embaralha(senha: string, sal: string) {
  const k = await crypto.subtle.importKey("raw", te.encode(senha), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: te.encode(sal), iterations: 210000 }, k, 256));
}
const txt = (v: unknown, max: number, nome = "") => { const t = String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max); if (nome && !t) throw new Erro(`Preencha: ${nome}`); return t; };
const num = (v: unknown, a: number, b: number, nome: string) => { const n = Number(v); if (!Number.isInteger(n) || n < a || n > b) throw new Erro(`Valor inválido: ${nome}`); return n; };
const preco = (v: unknown) => v === null || v === "" || v === undefined ? null : num(v, 1, 100000000, "preço");
const email = (v: unknown) => { const e = txt(v, 120).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) throw new Erro("Confira o e-mail"); return e; };

async function freia(chave: string, max: number, minutos: number) {
  const k = await resumo(chave);
  const [{ n }] = await sql`select count(*)::int n from charm.tentativas where chave = ${k} and quando > now() - make_interval(mins => ${minutos})`;
  if (n >= max) throw new Erro("Muitas tentativas seguidas. Espere alguns minutos.", 429);
  await sql`insert into charm.tentativas (chave) values (${k})`;
  if (Math.random() < .02) await sql`delete from charm.tentativas where quando < now() - interval '2 days'`;
}
const cfg = async (k: string): Promise<J> => (await sql`select valor from charm.config where chave = ${k}`)[0]?.valor ?? {};

/* ---------- prazos: dias úteis, sem feriados nacionais de data fixa ---------- */
const FERIADOS = ["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"];
function uteis(de: Date, dias: number) {
  const d = new Date(de.toLocaleString("en-US", { timeZone: "America/Sao_Paulo" })); d.setHours(12, 0, 0, 0);
  while (dias > 0) { d.setDate(d.getDate() + 1); const f = `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; if (d.getDay() % 6 && !FERIADOS.includes(f)) dias--; }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* ---------- frete por faixa de CEP ---------- */
const FAIXAS: [number, string, string][] = [[19999, "SP", "sudeste"], [28999, "RJ", "sudeste"], [29999, "ES", "sudeste"], [39999, "MG", "sudeste"], [48999, "BA", "nordeste"], [49999, "SE", "nordeste"], [56999, "PE", "nordeste"], [57999, "AL", "nordeste"], [58999, "PB", "nordeste"], [59999, "RN", "nordeste"], [63999, "CE", "nordeste"], [64999, "PI", "nordeste"], [65999, "MA", "nordeste"], [68899, "PA", "norte"], [68999, "AP", "norte"], [69299, "AM", "norte"], [69399, "RR", "norte"], [69899, "AM", "norte"], [69999, "AC", "norte"], [72799, "DF", "centro"], [72999, "GO", "centro"], [73699, "DF", "centro"], [76799, "GO", "centro"], [76999, "RO", "norte"], [77999, "TO", "norte"], [78899, "MT", "centro"], [79999, "MS", "centro"], [82999, "PR", "curitiba"], [87999, "PR", "parana"], [89999, "SC", "sul"], [99999, "RS", "sul"]];
function regiao(cep: string) { const n = +cep.slice(0, 5); if (cep.length !== 8 || n < 1000) throw new Erro("CEP inválido"); return FAIXAS.find(([m]) => n <= m)!; }
async function fretes(cepBruto: unknown, subtotal: number) {
  const cep = String(cepBruto ?? "").replace(/\D/g, ""), [, uf, r] = regiao(cep), f = await cfg("frete"), t = f.regioes?.[r]; if (!t) throw new Erro("Ainda não enviamos para este CEP");
  const livre = f.gratis > 0 && subtotal >= f.gratis;
  return { cep, uf, opcoes: [{ id: "eco", nome: "Entrega econômica", valor: livre ? 0 : t.eco.valor, dias: t.eco.dias }, { id: "exp", nome: "Entrega expressa", valor: t.exp.valor, dias: t.exp.dias }] };
}

/* ---------- itens: o preço vem sempre do banco, nunca do navegador ---------- */
// opções de cada peça: [nome na tela, obrigatória, tamanho máximo ou lista de valores]
const AROS = ["Ainda não sei", ...Array.from({ length: 27 }, (_, i) => `Aro ${i + 8}`)];
const OPS: Record<string, [string, boolean, number | string[]][]> = {
  nome: [["Nome", true, 14]], letra: [["Letra", true, ["Redonda", "Clássica", "Marcante"]]], aro: [["Aro", true, AROS]], aros: [["Aro de um", true, AROS], ["Aro do outro", true, AROS]], inicial: [["Inicial", true, 12]], grava: [["Gravação", false, 40]], curso: [["Curso", true, 60]],
  comp: [["Corrente", true, ["40 cm", "45 cm", "50 cm", "60 cm"]]], pulso: [["Volta do pulso", true, 20]], pingentes: [["Símbolos", false, 80]], larg: [["Largura", true, ["2 mm", "4 mm", "6 mm"]]], foto: [["Foto", true, 36]],
};
async function confere(lista: unknown) {
  if (!Array.isArray(lista) || !lista.length || lista.length > 20) throw new Erro("A sacola está vazia");
  const slugs = [...new Set(lista.map((i) => String(i?.slug)))], ps = await sql`select * from charm.produtos where slug in ${sql(slugs)}`;
  return lista.map((i: J) => {
    const p = ps.find((x: J) => x.slug === i.slug); if (!p || !p.ativo) throw new Erro("Uma das joias saiu do catálogo. Remova-a da sacola.", 409);
    const metal = i.metal === "Ouro 18k" ? "Ouro 18k" : "Prata", valor = metal === "Prata" ? p.prata : p.ouro; if (!valor) throw new Erro(`${p.nome} não está disponível em ${metal.toLowerCase()}`, 409);
    const qtd = num(i.qtd ?? 1, 1, 10, "quantidade"), ops: J = {};
    for (const o of p.ops) for (const [n, obr, regra] of OPS[o] ?? []) {
      const v = txt(i.ops?.[n], typeof regra === "number" ? regra : 40);
      if (!v) { if (obr) throw new Erro(`${p.nome}: escolha ${n.toLowerCase()}`); continue; }
      if (Array.isArray(regra) && !regra.includes(v)) throw new Erro(`${p.nome}: opção inválida em ${n.toLowerCase()}`);
      if (n === "Foto" && !/^[0-9a-f-]{36}$/.test(v)) throw new Erro("Envie a foto de novo");
      ops[n] = v;
    }
    return { slug: p.slug, nome: p.nome, texto: p.texto, metal, ops, qtd, valor, prazo: p.prazo, estoque: p.estoque, foto: p.foto };
  });
}

/* ---------- pagamento: um objeto por empresa. Trocar de maquininha = acrescentar um provedor aqui ---------- */
type Resultado = { situacao: "pendente" | "aprovado" | "recusado"; dados: J; motivo?: string };
interface Provedor { cobra(p: J, metodo: string, parcelas: number, extra: J): Promise<Resultado>; }
const PROVEDORES: Record<string, Provedor> = {
  // simulação: não pede cartão, não gera cobrança
  teste: {
    async cobra(p, metodo, _n, extra) {
      if (metodo === "pix") return { situacao: "pendente", dados: { copia: `PIX-DE-TESTE-CHARM-${p.id}`, expira: new Date(Date.now() + 30 * 60e3).toISOString() } };
      return extra.simula === "recusado" ? { situacao: "recusado", dados: {}, motivo: "O cartão de teste foi recusado. Tente outro ou pague com Pix." } : { situacao: "aprovado", dados: { cartao: "Cartão de teste" } };
    },
  },
};

const ROTULO: J = { aguardando: "Pedido recebido", pago: "Pagamento aprovado", producao: "Em produção", pronto: "Pronto para retirada", enviado: "Pedido enviado", entrega: "Saiu para entrega", entregue: "Entregue", cancelado: "Pedido cancelado" };
const caminho = (e: J) => e.tipo === "retirada" ? ["aguardando", "pago", "producao", "pronto", "entregue"] : ["aguardando", "pago", "producao", "enviado", "entrega", "entregue"];
const evento = (db: any, pedido: number, status: string | null, titulo: string, texto = "", autor = "", local = "") => db`insert into charm.eventos (pedido, status, titulo, texto, autor, local) values (${pedido}, ${status}, ${titulo}, ${texto}, ${autor}, ${local})`;
const devolve = async (db: any, p: J) => { for (const i of p.itens) await db`update charm.produtos set estoque = estoque + ${i.qtd} where slug = ${i.slug} and estoque is not null`; };
async function aprova(db: any, p: J, dados: J) {
  if (p.status !== "aguardando") return;
  const prev = uteis(new Date(), p.prazo + (p.entrega.dias ?? 0));
  await db`update charm.pedidos set status = 'pago', pago_em = now(), previsao = ${prev}, pagamento = pagamento || ${db.json({ ...dados, situacao: "aprovado" })} where id = ${p.id}`;
  await evento(db, p.id, "pago", ROTULO.pago, "Recebemos o pagamento. A próxima etapa é a produção da sua joia.");
}
// pedido sem pagamento por 24 h é cancelado e a peça volta para o estoque
async function vence() {
  await sql.begin(async (db) => {
    const l = await db`select * from charm.pedidos where status = 'aguardando' and criado < now() - interval '24 hours' for update skip locked limit 20`;
    for (const p of l) { await db`update charm.pedidos set status = 'cancelado' where id = ${p.id}`; await evento(db, p.id, "cancelado", ROTULO.cancelado, "O pagamento não foi feito em 24 horas."); await devolve(db, p); }
  });
}
const codigo = (id: number | string) => "CJ" + id, deCodigo = (c: unknown) => { const m = /^\s*(?:cj)?\s*-?\s*(\d{4,12})\s*$/i.exec(String(c ?? "")); if (!m) throw new Erro("Confira o número do pedido"); return +m[1]; };
async function mostra(p: J, dentro = false) {
  const ev = await sql`select status, titulo, texto, local, quando ${dentro ? sql`, autor` : sql``} from charm.eventos where pedido = ${p.id} order by quando, id`;
  const pg = p.pagamento, r: J = { codigo: codigo(p.id), token: p.token, status: p.status, rotulo: p.status === "entregue" && p.entrega.tipo === "retirada" ? "Retirado" : p.status === "aguardando" ? "Aguardando pagamento" : ROTULO[p.status], caminho: caminho(p.entrega), itens: p.itens, subtotal: p.subtotal, frete: p.frete, desconto: p.desconto, total: p.total, entrega: p.entrega, cliente: dentro ? p.cliente : { ...p.cliente, cpf: "•••.•••.•" + p.cliente.cpf.slice(7, 9) + "-" + p.cliente.cpf.slice(9) }, criado: p.criado, pago_em: p.pago_em, previsao: p.previsao, prazo: p.prazo, rastreio: p.rastreio, eventos: ev, teste: p.teste,
    pagamento: { metodo: pg.metodo, parcelas: pg.parcelas, situacao: pg.situacao, copia: p.status === "aguardando" ? pg.copia : undefined, qr: p.status === "aguardando" ? pg.qr : undefined, expira: pg.expira } };
  if (dentro) { r.id = p.id; r.nota = p.nota; } return r;
}
const busca = async (b: J) => { const [p] = await sql`select * from charm.pedidos where id = ${deCodigo(b.codigo)} and token = ${txt(b.token, 80)}`; if (!p) throw new Erro("Pedido não encontrado", 404); return p; };

/* ---------- ações abertas ao cliente ---------- */
const ABERTAS: Record<string, (b: J, ip: string) => Promise<unknown>> = {
  async catalogo() {
    const [l, g, f, ps] = await Promise.all([cfg("loja"), cfg("pagamento"), cfg("frete"), sql`select slug, nome, texto, metal, prata, ouro, cats, ops, prazo, estoque, foto from charm.produtos where ativo order by ordem, criado`]);
    return { loja: l, pagamento: { provedor: g.provedor, pix: g.pix, cartao: g.cartao, parcelas: g.parcelas, minima: g.minima, descontoPix: g.descontoPix }, gratis: f.gratis, produtos: ps };
  },
  async frete(b) { return await fretes(b.cep, Math.max(0, Number(b.subtotal) || 0)); },
  async foto(b, ip) { await freia("foto" + ip, 20, 60); return { id: await guardaFoto(b.dado, "cliente") }; },
  async criar(b, ip) {
    await freia("criar" + ip, 12, 60); vence().catch((e) => console.error("vence", e.message));
    const loja = await cfg("loja"), g = await cfg("pagamento"); if (!loja.aberta) throw new Erro("A loja está fechada para novos pedidos no momento.", 409);
    const c = b.cliente ?? {}, cpf = String(c.cpf ?? "").replace(/\D/g, ""), fone = String(c.fone ?? "").replace(/\D/g, "");
    const cliente = { nome: txt(c.nome, 80, "nome"), email: email(c.email), fone, cpf };
    if (cliente.nome.split(/\s+/).length < 2) throw new Erro("Escreva nome e sobrenome"); if (!/^\d{10,11}$/.test(fone)) throw new Erro("Confira o telefone com DDD"); if (!cpfOk(cpf)) throw new Erro("Confira o CPF");
    if (b.aceite !== true) throw new Erro("Confirme que leu as condições da compra");
    const metodo = b.metodo === "cartao" && g.cartao ? "cartao" : g.pix ? "pix" : "cartao";
      const itens = await confere(b.itens), subtotal = itens.reduce((s, i) => s + i.valor * i.qtd, 0), prazo = Math.max(...itens.map((i) => i.prazo));
      let entrega: J, frete = 0; const e = b.entrega ?? {};
      if (e.tipo === "retirada") { const l = loja.retirada.find((x: J) => x.id === e.loja); if (!l) throw new Erro("Escolha a loja de retirada"); entrega = { tipo: "retirada", nome: l.nome, texto: l.texto, dias: 0 }; }
      else { const f = await fretes(e.cep, subtotal), o = f.opcoes.find((x) => x.id === e.opcao); if (!o) throw new Erro("Escolha a forma de entrega"); frete = o.valor; entrega = { tipo: "envio", opcao: o.id, nome: o.nome, dias: o.dias, cep: f.cep, uf: f.uf, rua: txt(e.rua, 120, "rua"), numero: txt(e.numero, 12, "número"), compl: txt(e.compl, 60), bairro: txt(e.bairro, 80, "bairro"), cidade: txt(e.cidade, 80, "cidade") }; }
      const desconto = metodo === "pix" ? Math.round(subtotal * (g.descontoPix ?? 0) / 100) : 0, total = subtotal + frete - desconto;
      if (b.total !== undefined && b.total !== total) throw new Erro("O valor mudou desde que você abriu a página. Confira o novo total.", 409);
    return await sql.begin(async (db) => {
      for (const i of itens) {
        if (i.ops.Foto && !(await db`select 1 from charm.fotos where id = ${i.ops.Foto} and tipo = 'cliente'`).length) throw new Erro("Envie a foto de novo");
        if (i.estoque !== null && !(await db`update charm.produtos set estoque = estoque - ${i.qtd} where slug = ${i.slug} and estoque >= ${i.qtd} returning 1`).length) throw new Erro(`${i.nome} esgotou`, 409);
      }
      const [p] = await db`insert into charm.pedidos ${db({ token: sorteia(), cliente: db.json(cliente), entrega: db.json(entrega), itens: db.json(itens.map(({ estoque: _e, ...i }) => i)), subtotal, frete, desconto, total, prazo, teste: g.provedor === "teste", nota: "", origem: await resumo(ip), pagamento: db.json({ metodo }) } as any)} returning id, token`;
      await evento(db, p.id, "aguardando", ROTULO.aguardando, "Registramos a sua compra.");
      return { codigo: codigo(p.id), token: p.token, total };
    });
  },
  async ver(b, ip) { await freia("ver" + ip, 400, 60); return await mostra(await busca(b)); },
  async achar(b, ip) {
    await freia("achar" + ip, 30, 15); await freia("achar" + deCodigo(b.codigo), 10, 15); const [p] = await sql`select id, token from charm.pedidos where id = ${deCodigo(b.codigo)} and cliente->>'email' = ${email(b.email)}`;
    if (!p) throw new Erro("Não achamos um pedido com esse número e e-mail", 404); return { codigo: codigo(p.id), token: p.token };
  },
  async pagar(b, ip) {
    await freia("pagar" + ip, 30, 60); const g = await cfg("pagamento"), prov = PROVEDORES[g.provedor]; if (!prov) throw new Erro("Pagamento indisponível no momento", 503);
    const visto = await busca(b), metodo = b.metodo === "cartao" ? "cartao" : "pix"; if (!g[metodo]) throw new Erro("Forma de pagamento indisponível");
    const max = Math.max(1, Math.min(g.parcelas, Math.floor(visto.total / (g.minima || 1)))), n = metodo === "cartao" ? num(b.parcelas ?? 1, 1, max, "parcelas") : 1;
    const motivo = await sql.begin(async (db) => {
      const [p] = await db`select * from charm.pedidos where id = ${visto.id} for update`; if (p.status !== "aguardando") return "";
      const desconto = metodo === "pix" ? Math.round(p.subtotal * (g.descontoPix ?? 0) / 100) : 0; p.total = p.subtotal + p.frete - desconto;
      const r = await prov.cobra(p, metodo, n, b);
      await db`update charm.pedidos set desconto = ${desconto}, total = ${p.total}, pagamento = ${db.json({ metodo, parcelas: n, situacao: r.situacao, provedor: g.provedor, ...r.dados })} where id = ${p.id}`;
      if (r.situacao === "aprovado") await aprova(db, p, {}); return r.motivo ?? "";
    });
    if (motivo) throw new Erro(motivo, 402); return await mostra(await busca(b));
  },
  // botão "simular" da tela de Pix: só existe enquanto o provedor é o de teste
  async simular(b) {
    if ((await cfg("pagamento")).provedor !== "teste") throw new Erro("Indisponível", 403); const v = await busca(b); if (!v.teste) throw new Erro("Indisponível", 403);
    await sql.begin(async (db) => { const [p] = await db`select * from charm.pedidos where id = ${v.id} for update`; await aprova(db, p, {}); }); return await mostra(await busca(b));
  },
  async desistir(b) {
    const v = await busca(b);
    await sql.begin(async (db) => { const [p] = await db`select * from charm.pedidos where id = ${v.id} for update`; if (p.status !== "aguardando") throw new Erro("Este pedido já foi pago. Fale com a loja para cancelar."); await db`update charm.pedidos set status = 'cancelado' where id = ${p.id}`; await evento(db, p.id, "cancelado", ROTULO.cancelado, "Cancelado por você antes do pagamento."); await devolve(db, p); });
    return await mostra(await busca(b));
  },
  /* painel: entrada */
  async entrar(b, ip) {
    const m = email(b.email); await freia("entrar" + ip, 12, 15); await freia("entrar" + m, 8, 15);
    const [u] = await sql`select * from charm.equipe where email = ${m}`, h = await embaralha(txt(b.senha, 200), u?.sal ?? "nada"); if (!u || h !== u.senha) throw new Erro("E-mail ou senha incorretos", 401);
    return await abreSessao(u.id);
  },
  async convite(b, ip) { await freia("convite" + ip, 20, 15); const [c] = await sql`select dono from charm.convites where chave = ${await resumo(txt(b.convite, 100))} and usado is null and expira > now()`; if (!c) throw new Erro("Este convite venceu ou já foi usado", 404); return c; },
  async ativar(b, ip) {
    await freia("ativar" + ip, 10, 15); const nome = txt(b.nome, 60, "nome"), m = email(b.email), senha = String(b.senha ?? ""); if (senha.length < 8 || senha.length > 200) throw new Erro("A senha precisa de pelo menos 8 caracteres");
    const sal = sorteia(16), h = await embaralha(senha, sal), k = await resumo(txt(b.convite, 100));
    const id = await sql.begin(async (db) => {
      const [c] = await db`update charm.convites set usado = now() where chave = ${k} and usado is null and expira > now() returning dono`; if (!c) throw new Erro("Este convite venceu ou já foi usado", 404);
      if ((await db`select 1 from charm.equipe where email = ${m}`).length) throw new Erro("Este e-mail já tem acesso. Entre com a senha."); return (await db`insert into charm.equipe (nome, email, sal, senha, dono) values (${nome}, ${m}, ${sal}, ${h}, ${c.dono}) returning id`)[0].id;
    });
    return await abreSessao(id);
  },
};
async function abreSessao(id: string) { const s = sorteia(32); await sql`delete from charm.sessoes where expira < now()`; await sql`insert into charm.sessoes values (${await resumo(s)}, ${id}, now() + interval '14 days')`; return { sessao: s }; }
function cpfOk(c: string) { if (!/^\d{11}$/.test(c) || /^(\d)\1+$/.test(c)) return false; for (const n of [9, 10]) { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); if ((s * 10 % 11) % 10 !== +c[n]) return false; } return true; }
async function guardaFoto(dado: unknown, tipo: string) {
  const m = /^data:image\/(webp|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(String(dado ?? "")); if (!m || m[2].length > 2_000_000) throw new Erro("Foto inválida ou grande demais");
  const b = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)); if (!(b[0] === 0xff && b[1] === 0xd8) && !(b[0] === 0x52 && b[8] === 0x57)) throw new Erro("Foto inválida");
  return (await sql`insert into charm.fotos (tipo, dado) values (${tipo}, ${b as any}) returning id`)[0].id;
}

/* ---------- ações do painel (exigem sessão) ---------- */
const PAINEL: Record<string, (b: J, u: J) => Promise<unknown>> = {
  async eu(_b, u) { return { nome: u.nome, email: u.email, dono: u.dono }; },
  async sair(_b, u) { await sql`delete from charm.sessoes where chave = ${u.chave}`; return {}; },
  async resumo() {
    await vence(); const l = await sql`select status, count(*)::int n from charm.pedidos group by status`;
    const [v] = await sql`select coalesce(sum(total),0)::bigint::float8 total, count(*)::int n from charm.pedidos where pago_em is not null and status <> 'cancelado' and pago_em > date_trunc('month', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'`;
    const [a] = await sql`select count(*)::int n from charm.pedidos where status in ('pago','producao') and previsao - coalesce((entrega->>'dias')::int, 0) <= (now() at time zone 'America/Sao_Paulo')::date`;
    return { status: Object.fromEntries(l.map((x) => [x.status, x.n])), mes: v, atrasados: a.n };
  },
  async pedidos(b) {
    const s = txt(b.status, 20), q = txt(b.busca, 60), pg = num(b.pagina ?? 0, 0, 10000, "página"), n = /^(?:cj)?\s*(\d{4,12})$/i.exec(q)?.[1] ?? null, like = "%" + q.replace(/[%_\\]/g, "\\$&") + "%";
    const l = await sql`select id, status, cliente->>'nome' nome, entrega->>'tipo' tipo, entrega->>'cidade' cidade, entrega->>'nome' via, itens, total, criado, previsao, teste, count(*) over()::int n from charm.pedidos where (${s} = '' or status = ${s}) and (${q} = '' or id = ${n}::bigint or cliente->>'nome' ilike ${like} or cliente->>'email' ilike ${like}) order by criado desc limit 30 offset ${pg * 30}`;
    return { total: l[0]?.n ?? 0, lista: l.map((p) => ({ codigo: codigo(p.id), status: p.status, nome: p.nome, tipo: p.tipo, cidade: p.cidade, via: p.via, itens: p.itens.map((i: J) => ({ nome: i.nome, metal: i.metal, qtd: i.qtd, slug: i.slug, foto: i.foto })), total: p.total, criado: p.criado, previsao: p.previsao, teste: p.teste })) };
  },
  async pedido(b) { const [p] = await sql`select * from charm.pedidos where id = ${deCodigo(b.codigo)}`; if (!p) throw new Erro("Pedido não encontrado", 404); return await mostra(p, true); },
  async mover(b, u) {
    const id = deCodigo(b.codigo), para = txt(b.status, 20), nota = txt(b.texto, 300);
    await sql.begin(async (db) => {
      const [p] = await db`select * from charm.pedidos where id = ${id} for update`; if (!p) throw new Erro("Pedido não encontrado", 404);
      if (p.status === "cancelado" || p.status === para) throw new Erro("Este pedido não pode mudar para essa etapa");
      if (para === "cancelado") { if (!nota) throw new Erro("Escreva o motivo do cancelamento"); await db`update charm.pedidos set status = 'cancelado' where id = ${id}`; await evento(db, id, para, ROTULO.cancelado, nota, u.nome); if (["aguardando", "pago", "producao"].includes(p.status)) await devolve(db, p); return; }
      const c = caminho(p.entrega); if (!c.includes(para) || para === "aguardando") throw new Erro("Etapa inválida para este pedido"); if (p.status === "aguardando" && para !== "pago") throw new Erro("Confirme o pagamento antes");
      if (para === "pago" && p.status === "aguardando") { await aprova(db, p, { manual: u.nome }); return; }
      if (para === "enviado") { const r = { empresa: txt(b.empresa, 60, "transportadora"), codigo: txt(b.rastreio, 60), link: txt(b.link, 300) }; if (r.link && !/^https:\/\//.test(r.link)) throw new Erro("O link de rastreio precisa começar com https://"); await db`update charm.pedidos set rastreio = ${db.json(r)}, previsao = ${uteis(new Date(), p.entrega.dias)} where id = ${id}`; }
      await db`update charm.pedidos set status = ${para} where id = ${id}`;
      const P: J = { producao: "Sua joia está sendo feita.", pronto: `Pode buscar em: ${p.entrega.nome}. Leve um documento e o número do pedido.`, enviado: "A joia saiu da loja e está a caminho.", entrega: "O pacote está na rota de entrega.", entregue: p.entrega.tipo === "retirada" ? "Joia retirada na loja." : "Entrega concluída." };
      await evento(db, id, para, para === "entregue" && p.entrega.tipo === "retirada" ? "Retirado" : ROTULO[para], nota || P[para] || "", u.nome);
    });
    return await PAINEL.pedido(b, u);
  },
  async andamento(b, u) {   // aviso de percurso: onde o pacote está
    const id = deCodigo(b.codigo), t = txt(b.titulo, 80, "o que aconteceu"); if (!(await sql`select 1 from charm.pedidos where id = ${id}`).length) throw new Erro("Pedido não encontrado", 404);
    await evento(sql, id, null, t, txt(b.texto, 300), u.nome, txt(b.local, 80)); if (b.previsao) { if (!/^\d{4}-\d\d-\d\d$/.test(b.previsao)) throw new Erro("Data inválida"); await sql`update charm.pedidos set previsao = ${b.previsao} where id = ${id}`; } return await PAINEL.pedido(b, u);
  },
  async nota(b) { await sql`update charm.pedidos set nota = ${txt(b.nota, 1000)} where id = ${deCodigo(b.codigo)}`; return {}; },
  async produtos() { return await sql`select slug, nome, texto, metal, prata, ouro, cats, ops, prazo, estoque, ativo, foto from charm.produtos order by ordem, criado`; },
  async produto(b) {
    const cats = (Array.isArray(b.cats) ? b.cats : []).filter((c: string) => ["aneis", "aliancas", "colares", "pulseiras", "brincos", "personalizados", "formatura", "masculino"].includes(c)), ops = (Array.isArray(b.ops) ? b.ops : []).filter((o: string) => o in OPS);
    const d = { nome: txt(b.nome, 80, "nome"), texto: txt(b.texto, 600), metal: b.metal === "Ouro 18k" ? "Ouro 18k" : "Prata", prata: preco(b.prata), ouro: preco(b.ouro), cats, ops, prazo: num(b.prazo, 0, 120, "prazo"), estoque: b.estoque === null || b.estoque === "" || b.estoque === undefined ? null : num(b.estoque, 0, 100000, "estoque"), ativo: b.ativo !== false };
    if (!cats.length) throw new Erro("Escolha pelo menos uma categoria"); if (d.ativo && !(d.metal === "Prata" ? d.prata : d.ouro)) throw new Erro(`Preencha o preço em ${d.metal.toLowerCase()}, que é o metal da foto`);
    let slug = txt(b.slug, 60); if (slug) { if (!(await sql`update charm.produtos set ${sql({ ...d } as any)} where slug = ${slug} returning 1`).length) throw new Erro("Joia não encontrada", 404); }
    else { slug = d.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "joia"; if (slug.length < 2 || (await sql`select 1 from charm.produtos where slug = ${slug}`).length) slug += "-" + sorteia(2); await sql`insert into charm.produtos ${sql({ slug, ...d } as any)}`; }
    if (b.dado) { const f = await guardaFoto(b.dado, "produto"); await sql`update charm.produtos set foto = ${f} where slug = ${slug}`; } return { slug };
  },
  async config() { const [l, g, f] = await Promise.all([cfg("loja"), cfg("pagamento"), cfg("frete")]); return { loja: l, pagamento: g, frete: f }; },
  async configurar(b, u) {
    if (!u.dono) throw new Erro("Só o dono da loja muda as configurações", 403); const l = await cfg("loja"), g = await cfg("pagamento"), f = await cfg("frete");
    if (b.loja) await sql`update charm.config set valor = ${sql.json({ ...l, aberta: b.loja.aberta !== false, razao: txt(b.loja.razao, 120), cnpj: txt(b.loja.cnpj, 20), email: b.loja.email ? email(b.loja.email) : "", telefone: txt(b.loja.telefone, 30) })} where chave = 'loja'`;
    if (b.pagamento) { if (!b.pagamento.pix && !b.pagamento.cartao) throw new Erro("Deixe pelo menos uma forma de pagamento"); await sql`update charm.config set valor = ${sql.json({ ...g, empresa: txt(b.pagamento.empresa, 40), pix: !!b.pagamento.pix, cartao: !!b.pagamento.cartao, parcelas: num(b.pagamento.parcelas, 1, 12, "parcelas"), minima: num(b.pagamento.minima, 100, 1000000, "parcela mínima"), descontoPix: num(b.pagamento.descontoPix, 0, 50, "desconto no Pix") })} where chave = 'pagamento'`; }
    if (b.frete) { const r: J = {}; for (const k of Object.keys(f.regioes)) r[k] = Object.fromEntries(["eco", "exp"].map((t) => [t, { valor: num(b.frete.regioes?.[k]?.[t]?.valor, 0, 1000000, "frete"), dias: num(b.frete.regioes?.[k]?.[t]?.dias, 1, 60, "dias do frete") }])); await sql`update charm.config set valor = ${sql.json({ gratis: num(b.frete.gratis, 0, 100000000, "frete grátis"), regioes: r })} where chave = 'frete'`; }
    return await PAINEL.config(b, u);
  },
  async equipe() { return await sql`select id, nome, email, dono from charm.equipe order by criado`; },
  async convidar(b, u) { if (!u.dono) throw new Erro("Só o dono da loja convida", 403); const c = sorteia(20); await sql`insert into charm.convites (chave, dono, expira) values (${await resumo(c)}, ${b.dono === true}, now() + interval '7 days')`; return { convite: c }; },
  async remover(b, u) { if (!u.dono || b.id === u.id) throw new Erro("Não é possível remover este acesso", 403); await sql`delete from charm.equipe where id = ${txt(b.id, 36)} and not dono`; return {}; },
};
async function quem(req: Request) {
  const s = req.headers.get("x-sessao") ?? "", chave = s ? await resumo(s) : "", [u] = s ? await sql`select e.id, e.nome, e.email, e.dono from charm.sessoes s join charm.equipe e on e.id = s.equipe where s.chave = ${chave} and s.expira > now()` : [];
  if (!u) throw new Erro("Entre de novo no painel", 401); return { ...u, chave } as J;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cab });
  try {
    const q = new URL(req.url).searchParams;
    if (req.method === "GET") {
      const id = q.get("foto") ?? ""; if (!/^[0-9a-f-]{36}$/.test(id)) throw new Erro("Não encontrado", 404);
      const [f] = await sql`select tipo, dado from charm.fotos where id = ${id}`; if (!f) throw new Erro("Não encontrado", 404);
      if (f.tipo === "cliente") { // foto pessoal: só para a loja ou para quem tem a chave do pedido
        const t = q.get("t"); const ok = t ? (await sql`select 1 from charm.pedidos where token = ${t} and itens @> ${sql.json([{ ops: { Foto: id } }])}`).length : await quem(req); if (!ok) throw new Erro("Não encontrado", 404);
      }
      return new Response(f.dado, { headers: { ...cab, "Content-Type": f.dado[0] === 0xff ? "image/jpeg" : "image/webp", "Cache-Control": f.tipo === "produto" ? "public, max-age=31536000, immutable" : "private, no-store" } });
    }
    const corpo = await req.text(); if (corpo.length > 2_200_000) throw new Erro("Envio grande demais", 413);
    const b = JSON.parse(corpo || "{}"), a = String(b.acao ?? ""), ip = (req.headers.get("x-vercel-forwarded-for") ?? req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    if (Object.hasOwn(ABERTAS, a)) return sai(await ABERTAS[a](b, ip)); if (Object.hasOwn(PAINEL, a)) return sai(await PAINEL[a](b, await quem(req)));
    throw new Erro("Ação desconhecida", 404);
  } catch (e) {
    if (e instanceof Erro) return sai({ erro: e.message }, e.cod); if (e instanceof SyntaxError) return sai({ erro: "Pedido inválido" }, 400);
    console.error(e); return sai({ erro: "Algo falhou do nosso lado. Tente de novo em instantes." }, 500);
  }
});
