// Junta as fontes e gera site/dados/agenda.json, que é o único arquivo de dados que o site lê.
//
// PROTÓTIPO: quase tudo foi conferido à mão em 14/12/2026 e está escrito em fontes-manuais.js,
// fontes-da-rua.js e rotinas.js. Só a Sympla já vem do coletor (npm run coletar). Na próxima
// etapa, cada fonte ganha o seu próprio coletor e este arquivo passa só a juntar tudo.
const fs = require('fs');
const path = require('path');
const manuais = require('./fontes-manuais');
const daRua = require('./fontes-da-rua');
const rotinasManuais = require('./rotinas');
const lugares = require('./lugares');
const perfis = require('./perfis');
const fotos = require('./fotos');
const { GRATIS, NAO_INFORMADO, de } = require('./precos');
const sympla = require('../dados-brutos/sympla.json');

const CREDITOS = path.join(__dirname, 'fotos-creditos.json'); // quem fotografou: sai do npm run fotos
const creditos = fs.existsSync(CREDITOS) ? JSON.parse(fs.readFileSync(CREDITOS, 'utf8')) : {};

const slug = (texto) => texto
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

// ---------------------------------------------------------------- eventos com data
function precoSympla(texto) {
  if (/gratuito/i.test(texto)) return GRATIS;
  const valores = [...texto.matchAll(/R\$\s*([\d.]+,\d{2})/g)].map((m) => Number(m[1].replace('.', '').replace(',', '.')));
  if (!valores.length) return NAO_INFORMADO;
  const menor = Math.min(...valores);
  const formatado = Number.isInteger(menor) ? String(menor) : menor.toFixed(2).replace('.', ',');
  return de(`A partir de R$ ${formatado}`);
}

const idSympla = (evento) => evento.url.split('/').pop();
const daSympla = sympla
  .map((evento) => ({ evento, escolha: manuais.escolhidosSympla[idSympla(evento)] }))
  .filter(({ escolha }) => escolha)
  .map(({ evento, escolha: [lugar, titulo, tipo, detalhe] }) => {
    const inicio = evento.inicio.slice(0, 16);
    const fim = evento.fim && evento.fim !== evento.inicio ? evento.fim.slice(0, 16) : null;
    return [lugar, inicio, fim, titulo, tipo, detalhe, precoSympla(evento.preco), { nome: 'Sympla', url: evento.url }];
  });

const eventos = [...manuais.sescGloria, ...manuais.outros, ...daRua, ...daSympla]
  .map(([lugar, inicio, fim, titulo, tipo, detalhe, preco, fonte, aviso]) => {
    const semHora = inicio.length === 10;
    return {
      id: `${slug(titulo).slice(0, 40)}-${inicio.slice(5, 10).replace('-', '')}${semHora ? '' : `-${inicio.slice(11).replace(':', '')}`}`,
      titulo,
      tipo,
      lugar,
      inicio,
      fim: fim && fim.length === 5 ? `${inicio.slice(0, 10)}T${fim}` : fim,
      ...(detalhe && { detalhe }),
      preco,
      fonte,
      ...(aviso && { aviso }),
    };
  })
  .sort((a, b) => a.inicio.localeCompare(b.inicio));

// ---------------------------------------------------------------- exposições e rotinas
const exposicoes = manuais.exposicoes.map((expo) => ({ id: `expo-${slug(expo.titulo).slice(0, 40)}`, tipo: 'exposicao', ...expo }));

const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
const rotinas = rotinasManuais.map((rotina, i, todas) => {
  const temXara = todas.some((outra, j) => j !== i && outra.titulo === rotina.titulo); // "Pagode no Gordinho" tem dois horários
  const id = `rotina-${slug(rotina.titulo)}${temXara ? `-${rotina.dias.map((d) => SEMANA[d]).join('-')}` : ''}`;
  return { id, dias: [], ...rotina };
});

const tudo = [...eventos, ...exposicoes, ...rotinas];
const semLugar = tudo.filter((item) => !lugares[item.lugar]);
if (semLugar.length) throw new Error(`Lugar desconhecido: ${semLugar.map((i) => i.lugar).join(', ')}`);
const repetidos = tudo.map((i) => i.id).filter((id, i, ids) => ids.indexOf(id) !== i);
if (repetidos.length) throw new Error(`IDs repetidos: ${repetidos.join(', ')}`);

// ---------------------------------------------------------------- lugares, com foto e Instagram
function enderecoDaLicenca(licenca) {
  if (/^CC0/.test(licenca)) return 'https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br';
  const [, termos, versao, porte] = licenca.match(/^CC (BY(?:-SA)?) ([\d.]+)( br)?$/i) || [];
  return termos && `https://creativecommons.org/licenses/${termos.toLowerCase()}/${versao}/${porte ? 'br/' : ''}deed.pt-br`;
}

function fotoDe(id) {
  const minha = creditos[`minha-${id}`];
  if (minha) return { arquivo: `minha-${id}`, ...(minha.autor && { autor: minha.autor }) };
  const credito = creditos[id];
  if (!credito || !fotos[id]) return null;
  const { legenda, arredores } = fotos[id];
  const licencaUrl = enderecoDaLicenca(credito.licenca);
  return {
    arquivo: id,
    legenda,
    ...(arredores && { arredores }),
    autor: [credito.autor, credito.ano].filter(Boolean).join(', '),
    licenca: credito.licenca,
    ...(licencaUrl && { licencaUrl }),
    pagina: credito.pagina,
  };
}

// O tipo de um lugar é o que ele mais tem na agenda, contando o que está em recesso.
function tipoDe(id) {
  const vezes = {};
  for (const { lugar, tipo } of tudo) if (lugar === id) vezes[tipo] = (vezes[tipo] || 0) + 1;
  const [principal] = Object.entries(vezes).sort((a, b) => b[1] - a[1])[0] || [perfis[id]?.tipo];
  if (!principal) throw new Error(`${id} não tem programação: diga o tipo em perfis.js`);
  return principal;
}

const agenda = {
  coletadoEm: manuais.COLETADO_EM,
  lugares: Object.fromEntries(Object.entries(lugares).map(([id, [nome, cidade, bairro, endereco, lat, lon, precisao = 'exata']]) => {
    const { instagram, nota } = perfis[id] || {};
    const foto = fotoDe(id);
    return [id, { nome, cidade, bairro, endereco, lat, lon, precisao, tipo: tipoDe(id), ...(instagram && { instagram }), ...(nota && { nota }), ...(foto && { foto }) }];
  })),
  eventos,
  exposicoes,
  rotinas,
};

for (const id of [...Object.keys(perfis), ...Object.keys(fotos)]) {
  if (!lugares[id]) throw new Error(`perfis.js ou fotos.js fala de um lugar que não existe: ${id}`);
}

fs.writeFileSync(path.join(__dirname, '..', 'site', 'dados', 'agenda.json'), JSON.stringify(agenda, null, 1));

// ---------------------------------------------------------------- resumo na tela
const todos = Object.values(agenda.lugares);
const cidades = [...new Set(todos.map((l) => l.cidade))];
const pausadas = rotinas.filter((r) => r.pausa).length;
console.log(`${eventos.length} eventos, ${exposicoes.length} exposições, ${rotinas.length - pausadas} rotinas (e ${pausadas} em recesso)`);
console.log(`${todos.length} lugares em ${cidades.length} cidades: ${todos.filter((l) => l.foto).length} com foto, ${todos.filter((l) => l.instagram).length} com Instagram`);
console.log(cidades.join(', '));

const semFoto = Object.keys(fotos).filter((id) => !creditos[id]);
if (semFoto.length) console.warn('Fotos escolhidas que ainda não baixei (npm run fotos):', semFoto.join(', '));
const sumidos = Object.keys(manuais.escolhidosSympla).filter((id) => !sympla.some((e) => idSympla(e) === id));
if (sumidos.length) console.warn('Não achei na coleta da Sympla:', sumidos.join(', '));
