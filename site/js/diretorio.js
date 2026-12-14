// O diretório: todos os lugares da agenda, por cidade, com a próxima coisa que acontece em cada um.
import { dataCurta, horaBonita, somarDias } from './agenda.js';
import { esc } from './html.js';
import { miniatura, capa, botaoInstagram, ondeFica, vazio } from './pecas.js';

// "Hoje, 18h Batalha do Estacionamento", "Em recesso Batalha do N9V" ou "Sem programação divulgada".
function proximaCoisa(lugar, hoje) {
  const { proximo, pausadas } = lugar;
  if (!proximo) {
    return pausadas.length ? `<strong>Em recesso</strong> ${esc(pausadas[0].titulo)}` : 'Sem programação divulgada';
  }
  if (proximo.classe === 'exposicao') return `<strong>Em cartaz</strong> ${esc(proximo.titulo)}`;
  const dia = proximo.dia === hoje ? 'Hoje' : proximo.dia === somarDias(hoje, 1) ? 'Amanhã' : dataCurta(proximo.dia);
  return `<strong>${esc([dia, proximo.hora && horaBonita(proximo.hora)].filter(Boolean).join(', '))}</strong> ${esc(proximo.titulo)}`;
}

export function linhaDoLugar(lugar, hoje, distancia) {
  return `<li class="lugar-na-lista">
    <button type="button" class="item-do-lugar" data-lugar="${esc(lugar.id)}">
      ${miniatura(lugar)}
      <span class="item__texto">
        <span class="item__titulo">${esc(lugar.nome)}</span>
        <span class="item__onde">${esc(ondeFica(lugar, distancia))}</span>
        <span class="item__pe proxima">${proximaCoisa(lugar, hoje)}</span>
      </span>
    </button>
    ${botaoInstagram(lugar)}
  </li>`;
}

function cartaoDoLugar(lugar, hoje, distancia) {
  return `<li class="programa programa--lugar">
    <button type="button" class="programa__lugar item-do-lugar" data-lugar="${esc(lugar.id)}">
      ${capa(lugar)}
      <span class="programa__nome">${esc(lugar.nome)}</span>
      <span class="programa__onde">${esc(ondeFica(lugar, distancia))}</span>
      <span class="programa__proxima">${proximaCoisa(lugar, hoje)}</span>
    </button>
    ${botaoInstagram(lugar)}
  </li>`;
}

export function desenharDiretorio({ lugares, hoje, distancias, grande, semNada }) {
  if (!lugares.length) return vazio(semNada);
  const desenhar = (lista) => (grande
    ? `<ul class="programas">${lista.map((l) => cartaoDoLugar(l, hoje, distancias?.get(l.id))).join('')}</ul>`
    : `<ul class="lugares">${lista.map((l) => linhaDoLugar(l, hoje, distancias?.get(l.id))).join('')}</ul>`);

  // Com a posição da pessoa, o que importa é a distância; sem ela, a cidade.
  if (distancias) {
    const perto = [...lugares].sort((a, b) => distancias.get(a.id) - distancias.get(b.id));
    return `<section><h2 class="dia"><strong>Do mais perto ao mais longe</strong></h2>${desenhar(perto)}</section>`;
  }
  const porCidade = new Map();
  for (const l of lugares) porCidade.set(l.cidade, [...(porCidade.get(l.cidade) || []), l]);
  return [...porCidade]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'pt-BR'))
    .map(([cidade, daCidade]) => `<section><h2 class="dia"><strong>${esc(cidade)}</strong> ${daCidade.length} ${daCidade.length === 1 ? 'lugar' : 'lugares'}</h2>${desenhar(daCidade)}</section>`)
    .join('');
}
