// A página de um lugar: foto, endereço, Instagram, cronograma e o que está em recesso.
import {
  TIPOS, tituloDoDia, quandoDoItem, quandoDaRotina, horarioDaExposicao, linkGoogleAgenda, linkComoChegar,
  textoParaCompartilhar, distanciaBonita, diaDaSemana,
} from './agenda.js';
import { icone } from './icones.js';
import { esc, linkSeguro } from './html.js';
import { medalha, preco, porDia, cabecalhoDoDia, horaDoItem, fotoGrande, linkDoInstagram, vazio } from './pecas.js';

const SEMANA_CURTA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const APROXIMADO = {
  rua: 'a rua está certa, a altura dela não',
  bairro: 'mostra só o bairro',
  cidade: 'mostra só a cidade',
};
const LEMBRETE = {
  samba: 'Bar muda de agenda: confirme antes de ir.',
  rima: 'Batalha muda de dia e de praça: confirme no Instagram antes de ir.',
};

function botaoDaFonte({ nome, url }) {
  const [desenho, texto] = /^instagram/i.test(nome) ? ['instagram', 'Ver no Instagram'] : /sympla|lets|meaple/i.test(nome) ? ['ingresso', 'Ver ingresso'] : ['ingresso', 'Ver na fonte'];
  return `<a class="botao" href="${esc(linkSeguro(url))}" target="_blank" rel="noopener">${icone(desenho)}${texto}</a>`;
}

function botoes(item, lugar, endereco) {
  const texto = `${textoParaCompartilhar(item, lugar)}\n${endereco}`;
  return `<div class="acoes">
    <button type="button" class="botao" aria-label="Salvar no calendário" aria-expanded="false" data-acao="abrir-menu">${icone('calendario')}Calendário</button>
    <a class="botao" aria-label="Mandar no WhatsApp" href="https://wa.me/?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">${icone('compartilhar')}WhatsApp</a>
    <div class="menu__opcoes" hidden>
      <a href="${esc(linkGoogleAgenda(item, lugar))}" target="_blank" rel="noopener">Google Agenda</a>
      <button type="button" data-acao="baixar-ics" data-item="${esc(item.id)}">iPhone, Mac ou Outlook</button>
    </div>
    <a class="botao" href="${esc(linkComoChegar(lugar))}" target="_blank" rel="noopener">${icone('rota')}Como chegar</a>
    ${botaoDaFonte(item.fonte)}
  </div>`;
}

const comAviso = (texto) => (texto ? `<p class="aviso">${icone('aviso')}<span>${esc(texto)}</span></p>` : '');

function cartao(item, lugar, aberto, endereco) {
  const fatos = item.classe === 'exposicao' ? [quandoDoItem(item), horarioDaExposicao(item)]
    : [item.classe === 'rotina' ? quandoDaRotina(item) : quandoDoItem(item)];
  const aviso = item.aviso || (item.classe === 'rotina' && !item.datas ? LEMBRETE[item.tipo] || 'Confirme antes de ir.' : '');
  return `<li>
    <details class="cartao" id="item-${esc(item.id)}" ${aberto ? 'open' : ''}>
      <summary>
        ${medalha(item.tipo, 'medalha--menor')}
        <span class="item__texto">
          <span class="item__titulo">${esc(item.titulo)}</span>
          ${item.detalhe ? `<span class="item__onde">${esc(item.detalhe)}</span>` : ''}
          <span class="item__pe">${preco(item)}</span>
        </span>
        <span class="item__hora">${item.classe === 'rotina' && !item.hora ? '' : horaDoItem(item)}</span>
      </summary>
      <div class="cartao__dentro">
        ${fatos.map((f) => `<p>${esc(f)}</p>`).join('')}
        ${comAviso(aviso)}
        ${botoes(item, lugar, endereco)}
        <p class="fonte">Fonte: ${esc(item.fonte.nome)}</p>
      </div>
    </details>
  </li>`;
}

// Régua do cronograma: um botão por dia, com um ponto da cor do tipo para cada evento.
function cronograma(dias, hoje) {
  if (dias.length < 2) return '';
  return `<div class="regua" role="group" aria-label="Cronograma: pular para um dia">
    ${dias.map(([dia, itens]) => `
      <button type="button" class="regua__dia${dia === hoje ? ' regua__dia--hoje' : ''}" data-acao="pular-para" data-dia="${dia}" aria-label="${esc(`${tituloDoDia(dia, hoje).resto}: ${itens.length}`)}">
        <span>${SEMANA_CURTA[diaDaSemana(dia)]}</span><strong>${Number(dia.slice(8))}</strong>
        <span class="regua__pontos">${itens.slice(0, 8).map((i) => `<i style="--cor:${TIPOS[i.tipo].cor}"></i>`).join('')}</span>
      </button>`).join('')}
  </div>`;
}

function emRecesso(rotina) {
  return `<li class="parada">
    ${medalha(rotina.tipo, 'medalha--menor')}
    <div class="item__texto">
      <p class="item__titulo">${esc(rotina.titulo)}</p>
      <p>${esc(rotina.pausa)}</p>
      ${rotina.dias.length ? `<p class="item__onde">Dia de costume: ${esc(quandoDaRotina(rotina))}</p>` : ''}
      ${botaoDaFonte(rotina.fonte)}
    </div>
  </li>`;
}

const tituloDasRotinas = (rotinas) => (rotinas.every((r) => r.datas) ? 'Vários dias' : rotinas.every((r) => r.semanas) ? 'Todo mês' : 'Toda semana');

// Quem chegou por um programa vê primeiro esse programa, aberto; o resto do cronograma vem depois.
function separar(itens, itemAberto) {
  const ehEle = (i) => i.id === itemAberto || i.rotina === itemAberto;
  // O link de uma rotina continua valendo na semana seguinte: "rotina-x-1219" abre a rotina x.
  const escolhido = itemAberto && (itens.find(ehEle) || itens.find((i) => i.rotina && itemAberto.startsWith(`${i.rotina}-`)));
  if (!escolhido) return { escolhido: null, resto: itens };
  return { escolhido, resto: itens.filter((i) => i !== escolhido && (!i.rotina || i.rotina !== escolhido.rotina)) };
}

export function desenharLugar({ lugar, itens, pausadas, hoje, itemAberto, distancia, linkDoItem }) {
  const { escolhido, resto } = separar(itens, itemAberto);
  const expos = resto.filter((i) => i.classe === 'exposicao');
  // A rotina aparece uma vez só, com os dias escritos por extenso.
  const rotinas = [...new Map(resto.filter((i) => i.classe === 'rotina').map((i) => [i.rotina, i])).values()];
  const dias = porDia(resto.filter((i) => i.classe === 'evento'));
  const jaPassou = itemAberto && !escolhido && !pausadas.some((r) => itemAberto.startsWith(r.id));
  const lista = (grupo, aberto = itens.length === 1) => `<ul class="itens">${grupo.map((i) => cartao(i, lugar, aberto, linkDoItem(i))).join('')}</ul>`;
  const titulo = (item) => (item.classe === 'evento' ? cabecalhoDoDia(item.dia, hoje, 'h3') : `<h3 class="dia"><strong>${item.classe === 'rotina' ? tituloDasRotinas([item]) : 'Em cartaz'}</strong></h3>`);
  const endereco = [lugar.endereco, lugar.bairro, lugar.cidade].filter((t, i, todos) => todos.indexOf(t) === i).join(', ');
  const semNada = {
    titulo: 'Nada marcado por enquanto.',
    motivo: lugar.instagram ? 'As novidades saem primeiro no Instagram do lugar.' : 'Quando este lugar divulgar algo, o mastro sobe de novo.',
  };
  return `
    <div class="lugar__barra" id="barra-do-lugar">
      <button type="button" class="voltar" data-acao="voltar">${icone('voltar')}Voltar</button>
      <span class="lugar__barra-nome" aria-hidden="true">${esc(lugar.nome)}</span>
    </div>
    ${fotoGrande(lugar, Boolean(escolhido))}
    <header class="lugar">
      <h2 tabindex="-1">${esc(lugar.nome)}</h2>
      <p class="lugar__endereco">${esc(endereco)}${distancia ? ` (${distanciaBonita(distancia)})` : ''}</p>
      ${lugar.precisao === 'exata' ? '' : `<p class="lugar__aprox">O ponto no mapa é aproximado: ${APROXIMADO[lugar.precisao]}.</p>`}
      ${lugar.nota ? `<p class="lugar__nota">${esc(lugar.nota)}</p>` : ''}
      <div class="lugar__botoes">
        <a class="botao botao--forte" href="${esc(linkComoChegar(lugar))}" target="_blank" rel="noopener">${icone('rota')}Como chegar</a>
        ${(lugar.instagram || []).map((perfil) => `<a class="botao" href="${esc(linkDoInstagram(perfil))}" target="_blank" rel="noopener" aria-label="Instagram @${esc(perfil)}">${icone('instagram')}@${esc(perfil)}</a>`).join('')}
      </div>
    </header>
    ${escolhido ? `<section class="escolhido">${titulo(escolhido)}${lista([escolhido], true)}</section>` : ''}
    ${jaPassou ? `<p class="aviso aviso--solto">${icone('aviso')}<span>O programa desse link já passou ou saiu da agenda. Veja o que vem por aí.</span></p>` : ''}
    ${cronograma(dias, hoje)}
    ${rotinas.length ? `<section><h3 class="dia"><strong>${tituloDasRotinas(rotinas)}</strong></h3>${lista(rotinas)}</section>` : ''}
    ${pausadas.length ? `<section><h3 class="dia"><strong>Em recesso</strong></h3><ul>${pausadas.map(emRecesso).join('')}</ul></section>` : ''}
    ${expos.length ? `<section><h3 class="dia"><strong>Em cartaz</strong></h3>${lista(expos)}</section>` : ''}
    ${dias.map(([dia, doDia]) => `<section id="dia-${dia}">${cabecalhoDoDia(dia, hoje, 'h3')}${lista(doDia)}</section>`).join('')}
    ${itens.length || pausadas.length ? '' : vazio(semNada)}`;
}
