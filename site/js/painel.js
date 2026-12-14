// A programação, dia por dia: em linhas (no painel) ou em cartões com foto (na lista grande).
// Só monta HTML; quem decide o que entra é o app.js.
import { tituloDoDia } from './agenda.js';
import { esc } from './html.js';
import { medalha, porDia, cabecalhoDoDia, peDoItem, horaDoItem, capa, ondeFica, vazio } from './pecas.js';
import { linhaDoLugar } from './diretorio.js';

const abreItem = (item) => `data-lugar="${esc(item.lugar)}" data-item="${esc(item.id)}"`;

// ---------------------------------------------------------------- linhas
function linha(item, lugar, distancia) {
  return `<li>
    <button type="button" class="item" ${abreItem(item)}>
      ${medalha(item.tipo)}
      <span class="item__texto">
        <span class="item__titulo">${esc(item.titulo)}</span>
        <span class="item__onde">${esc([lugar.nome, ondeFica({ cidade: lugar.cidade }, distancia)].join(', '))}</span>
        <span class="item__pe">${peDoItem(item)}</span>
      </span>
      <span class="item__hora">${horaDoItem(item)}</span>
    </button>
  </li>`;
}

// ---------------------------------------------------------------- cartões: um por lugar e por dia
const NO_CARTAO = 4;

function cartao(id, lugar, itens, distancia) {
  const sobra = itens.length > NO_CARTAO + 1 ? itens.length - NO_CARTAO : 0;
  const mostrados = sobra ? itens.slice(0, NO_CARTAO) : itens;
  return `<li class="programa">
    <button type="button" class="programa__lugar item-do-lugar" data-lugar="${esc(id)}">
      ${capa(lugar)}
      <span class="programa__nome">${esc(lugar.nome)}</span>
      <span class="programa__onde">${esc(ondeFica(lugar, distancia))}</span>
    </button>
    <ul>
      ${mostrados.map((item) => `<li><button type="button" class="programa__item item" ${abreItem(item)}>
        <span class="programa__hora">${horaDoItem(item)}</span>
        <span class="item__texto"><span class="programa__titulo">${esc(item.titulo)}</span><span class="item__pe">${peDoItem(item)}</span></span>
        ${medalha(item.tipo, 'medalha--mini')}
      </button></li>`).join('')}
      ${sobra ? `<li><button type="button" class="programa__mais item-do-lugar" data-lugar="${esc(id)}">E mais ${sobra} neste dia</button></li>` : ''}
    </ul>
  </li>`;
}

function cartoes(itens, agenda, distancias) {
  const porLugar = new Map();
  for (const item of itens) porLugar.set(item.lugar, [...(porLugar.get(item.lugar) || []), item]);
  return `<ul class="programas">${[...porLugar].map(([id, doLugar]) => cartao(id, agenda.lugares[id], doLugar, distancias?.get(id))).join('')}</ul>`;
}

// ---------------------------------------------------------------- a lista inteira
// achados: os lugares que a busca encontrou. Vêm antes da programação quando a pessoa digitou o nome de um deles.
export function desenharLista({ itens, agenda, hoje, distancias, grande, achados = [], semNada }) {
  if (!itens.length && !achados.length) return vazio(semNada);
  const comDia = itens.filter((i) => i.classe !== 'exposicao');
  const expos = itens.filter((i) => i.classe === 'exposicao');
  const grupo = (lista) => (grande
    ? cartoes(lista, agenda, distancias)
    : `<ul class="itens">${lista.map((item) => linha(item, agenda.lugares[item.lugar], distancias?.get(item.lugar))).join('')}</ul>`);
  const primeiros = achados.slice(0, achados.length > 5 ? 3 : 5);
  const lugares = primeiros.length ? `<section><h2 class="dia"><strong>Lugares</strong></h2>
    <ul class="lugares">${primeiros.map((l) => linhaDoLugar(l, hoje, distancias?.get(l.id))).join('')}</ul>
    ${achados.length > primeiros.length ? `<button type="button" class="ver-mais" data-acao="ver-lugares">Ver os ${achados.length} lugares encontrados</button>` : ''}
  </section>` : '';
  const peloNome = achados[0]?.peso === 0;
  return [
    peloNome ? lugares : '',
    ...porDia(comDia).map(([dia, doDia]) => `<section aria-label="${esc(tituloDoDia(dia, hoje).resto)}">${cabecalhoDoDia(dia, hoje)}${grupo(doDia)}</section>`),
    expos.length ? `<section><h2 class="dia"><strong>Em cartaz</strong> exposições e museus</h2>${grupo(expos)}</section>` : '',
    peloNome ? '' : lugares,
  ].join('');
}
