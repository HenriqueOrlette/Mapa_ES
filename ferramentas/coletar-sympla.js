// Coleta os eventos culturais da Sympla nas cidades do ES.
// 1) lê a lista de cada cidade; 2) abre cada evento e pega data, local e coordenadas;
// 3) guarda só o que é cultura e fica mesmo no ES (a Sympla completa listas vazias com outros estados).
const fs = require('fs');
const path = require('path');

const CIDADES = [
  'vitoria', 'vila-velha', 'serra', 'cariacica', 'viana', 'guarapari', 'anchieta', 'marataizes',
  'cachoeiro-de-itapemirim', 'castelo', 'alegre', 'domingos-martins', 'venda-nova-do-imigrante',
  'santa-teresa', 'aracruz', 'linhares', 'colatina', 'sao-mateus', 'conceicao-da-barra', 'nova-venecia',
];
const LISTAS = ['', '&cl=teatro', '&cl=musica-e-balada'];
const SAIDA = path.join(__dirname, '..', 'dados-brutos', 'sympla.json');
const CABECALHOS = { 'User-Agent': 'Mozilla/5.0 (compatible; agenda-es-prototipo)' };

const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));
const limpar = (html) => html
  .replace(/<!--.*?-->/g, '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

async function buscar(url) {
  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    try {
      const resposta = await fetch(url, { headers: CABECALHOS, signal: AbortSignal.timeout(25000) });
      if (resposta.ok) return await resposta.text();
      if (resposta.status === 404) return '';
    } catch (erro) {
      if (tentativa === 2) console.warn(`  falhou: ${url} (${erro.message})`);
    }
    await pausa(1200);
  }
  return '';
}

function lerCartoes(html) {
  return [...html.matchAll(/<article[^>]*event-card[\s\S]*?<\/article>/g)].map(([cartao]) => ({
    url: (cartao.match(/href="([^"?]*\/evento\/[^"?]+)/) || [])[1],
    preco: limpar((cartao.match(/event-card-price[^>]*>([\s\S]*?)<\/p>/) || [, ''])[1]),
  })).filter((c) => c.url);
}

function lerEvento(html) {
  const bloco = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!bloco) return null;
  const evento = JSON.parse(bloco[1])?.props?.pageProps?.hydrationData?.eventHydration?.event;
  if (!evento) return null;
  const lugar = evento.eventsAddress || {};
  return {
    titulo: (evento.name || '').trim(),
    inicio: evento.startDateMultiFormat?.ISO8601,
    fim: evento.endDateMultiFormat?.ISO8601,
    categoria: evento.eventsCategory?.slug || '',
    area: evento.eventsCategory?.vertical || '',
    cobranca: evento.paymentEventType,
    cancelado: Boolean(evento.cancelled),
    produtor: evento.eventsHost?.name || '',
    local: {
      nome: (lugar.name || '').trim(),
      endereco: [lugar.address, lugar.addressNum].filter(Boolean).join(', '),
      bairro: lugar.neighborhood || '',
      cidade: lugar.city || '',
      uf: lugar.state || '',
      lat: lugar.geolocation?.latitude ?? null,
      lon: lugar.geolocation?.longitude ?? null,
    },
  };
}

async function coletar() {
  const encontrados = new Map();
  for (const cidade of CIDADES) {
    for (const lista of LISTAS) {
      const html = await buscar(`https://www.sympla.com.br/eventos?city=${cidade}-es${lista}`);
      for (const cartao of lerCartoes(html)) if (!encontrados.has(cartao.url)) encontrados.set(cartao.url, cartao);
      await pausa(250);
    }
  }
  console.log(`${encontrados.size} links encontrados`);

  const eventos = [];
  for (const cartao of encontrados.values()) {
    const evento = lerEvento(await buscar(cartao.url));
    if (evento) eventos.push({ ...evento, preco: cartao.preco, url: cartao.url });
    await pausa(250);
  }
  fs.writeFileSync(SAIDA, JSON.stringify(eventos, null, 1));

  const noES = eventos.filter((e) => e.local.uf === 'ES');
  const contar = (lista, chave) => lista.reduce((s, e) => ((s[chave(e)] = (s[chave(e)] || 0) + 1), s), {});
  console.log(`${eventos.length} lidos, ${noES.length} no ES`);
  console.log('categorias no ES:', contar(noES, (e) => `${e.area}/${e.categoria}`));
  console.log('cidades no ES:', contar(noES, (e) => e.local.cidade));
}

coletar();
