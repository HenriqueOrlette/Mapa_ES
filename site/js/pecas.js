// Pedaços de tela que aparecem em mais de um lugar: lista, diretório e página do lugar.
import { TIPOS, horaBonita, tituloDoDia, dataPorExtenso, dataCurta, distanciaBonita, diasDaRotina } from './agenda.js';
import { icone } from './icones.js';
import { esc, linkSeguro } from './html.js';

export const medalha = (tipo, classe = '') => `<span class="medalha ${classe}" style="--cor:${TIPOS[tipo].cor}">${icone(tipo)}</span>`;

export const preco = (item) => `<span class="${item.preco.gratis ? 'preco preco--gratis' : 'preco'}">${esc(item.preco.texto)}</span>`;

export const cabecalhoDoDia = (dia, hoje, titulo = 'h2') => {
  const { forte, resto } = tituloDoDia(dia, hoje);
  return `<${titulo} class="dia"><strong>${esc(forte)}</strong> ${esc(resto)}</${titulo}>`;
};

export function porDia(itens) {
  const dias = new Map();
  for (const item of itens) {
    if (!dias.has(item.dia)) dias.set(item.dia, []);
    dias.get(item.dia).push(item);
  }
  return [...dias];
}

// O que vai embaixo do título: preço, prazo da exposição ou o lembrete de que a rotina pode mudar.
export function peDoItem(item) {
  if (item.classe === 'rotina') {
    const ritmo = item.semanas || item.dias.length > 1 ? diasDaRotina(item) : 'Toda semana';
    const lembrete = item.datas ? '' : `<span>${esc(ritmo)}, confirme antes</span>`;
    return `${item.preco.gratis || item.datas ? preco(item) : ''}${lembrete}`;
  }
  if (item.classe === 'exposicao') {
    const prazo = item.ate ? `Até ${dataPorExtenso(item.ate)}` : 'Acervo permanente';
    return `${item.preco.gratis ? preco(item) : ''}<span>${esc(prazo)}</span>`;
  }
  if (item.emAndamento) return `<span>Começou ${esc(dataCurta(item.inicio.slice(0, 10)))}</span>${preco(item)}`;
  return preco(item);
}

export function horaDoItem(item) {
  if (item.hora) return horaBonita(item.hora);
  return item.classe === 'exposicao' || item.emAndamento ? '' : '<small>sem hora</small>';
}

// ---------------------------------------------------------------- foto do lugar
// Foto de arredores nunca passa por foto do lugar: ou leva o aviso, ou não aparece (na miniatura não cabe aviso).
export function miniatura({ foto, tipo }) {
  if (foto && !foto.arredores) return `<img class="miniatura" src="fotos/${esc(foto.arquivo)}-p.webp" alt="" width="60" height="60" loading="lazy">`;
  return `<span class="miniatura miniatura--tipo" style="--cor:${TIPOS[tipo].cor}">${icone(tipo)}</span>`;
}

export function capa({ foto, tipo }) {
  if (!foto) return `<span class="capa capa--tipo" style="--cor:${TIPOS[tipo].cor}">${icone(tipo)}</span>`;
  return `<span class="capa"><img src="fotos/${esc(foto.arquivo)}.webp" alt="" width="960" height="540" loading="lazy">${foto.arredores ? '<span class="capa__aviso">Nos arredores</span>' : ''}</span>`;
}

// "Fulano, 2022, CC BY 4.0", com link para a página da foto e para a licença.
export function creditoDaFoto({ autor, pagina, licenca, licencaUrl }) {
  const link = (texto, url) => (url ? `<a href="${esc(linkSeguro(url))}" target="_blank" rel="noopener">${esc(texto)}</a>` : esc(texto));
  return autor ? [link(autor, pagina), licenca && link(licenca, licencaUrl)].filter(Boolean).join(', ') : '';
}

// Foto grande com legenda e crédito. Sem foto livre, uma faixa na cor do tipo.
// baixa: mais estreita, para sobrar tela para o programa escolhido.
export function fotoGrande(lugar, baixa) {
  const { foto } = lugar;
  if (!foto) return `<div class="faixa" style="--cor:${TIPOS[lugar.tipo].cor}" aria-hidden="true">${icone(lugar.tipo)}</div>`;
  const legenda = foto.arredores ? `Nos arredores: ${foto.legenda}` : foto.legenda;
  const credito = creditoDaFoto(foto);
  return `<figure class="foto${baixa ? ' foto--baixa' : ''}">
    <img src="fotos/${esc(foto.arquivo)}.webp" alt="${esc(legenda || lugar.nome)}" width="960" height="540">
    <figcaption>${[legenda && `<span>${esc(legenda)}.</span>`, credito && `Foto: ${credito}`].filter(Boolean).join(' ')}</figcaption>
  </figure>`;
}

// ---------------------------------------------------------------- Instagram
export const linkDoInstagram = (perfil) => `https://www.instagram.com/${encodeURIComponent(perfil)}/`;

export const botaoInstagram = (lugar) => (lugar.instagram
  ? `<a class="so-icone" href="${esc(linkDoInstagram(lugar.instagram[0]))}" target="_blank" rel="noopener" aria-label="Instagram de ${esc(lugar.nome)}" title="@${esc(lugar.instagram[0])}">${icone('instagram')}</a>`
  : '');

export const ondeFica = (lugar, distancia) => [lugar.bairro, lugar.cidade, distancia ? distanciaBonita(distancia) : '']
  .filter((texto, i, todos) => texto && todos.indexOf(texto) === i).join(', ');

export const vazio = ({ titulo, motivo, botao, acao, sugestoes = [] }) => `<div class="vazio">
  <p class="vazio__titulo">${esc(titulo)}</p>
  <p>${esc(motivo)}</p>
  ${sugestoes.length ? `<p class="sugestoes">${sugestoes.map((s) => `<button type="button" class="botao" data-acao="buscar" data-texto="${esc(s)}">${esc(s)}</button>`).join('')}</p>` : ''}
  ${botao ? `<button type="button" class="botao botao--forte" data-acao="${acao}">${esc(botao)}</button>` : ''}
</div>`;
