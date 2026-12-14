// Junta tudo: guarda o que está escolhido e mantém mapa e painel contando a mesma história.
import {
  TIPOS, agoraNoEs, programacao, contarPorDia, listaDeLugares, cidades, buscar, distanciaKm, arquivoIcs,
  dataPorExtenso, dataCurta, nesteDia,
} from './agenda.js';
import { criarMapa } from './mapa.js';
import { criarGaveta } from './gaveta.js';
import { criarCalendario } from './calendario.js';
import { desenharLista } from './painel.js';
import { desenharDiretorio } from './diretorio.js';
import { desenharLugar } from './lugar.js';
import { creditoDaFoto } from './pecas.js';
import { icone } from './icones.js';
import { esc } from './html.js';

const $ = (seletor) => document.querySelector(seletor);
const raiz = document.documentElement;
for (const vaga of document.querySelectorAll('[data-icone]')) vaga.outerHTML = icone(vaga.dataset.icone);

const estado = {
  vista: 'programacao', // ou 'lugares', o diretório
  emLista: false, // no computador: a lista grande por cima do mapa
  periodo: 'semana', // 'hoje', 'fds', 'semana', 'tudo' ou 'dia'
  dia: null, // o dia escolhido no calendário
  tipos: new Set(),
  gratis: false,
  cidade: '',
  busca: '', // enquanto há busca, os outros filtros não valem
  lugar: null, // id do lugar aberto no painel
  item: null, // evento que deve aparecer aberto na página do lugar
  posicao: null, // { lat, lon } de quem pediu "perto de mim"
};

const FRASES = {
  hoje: () => 'hoje',
  fds: () => 'no fim de semana',
  semana: () => 'nos próximos 7 dias',
  tudo: () => 'daqui para a frente',
  dia: () => nesteDia(estado.dia),
};
const SUGESTOES = ['batalha de rima', 'forró', 'vinil', 'congo', 'stand-up'];

async function iniciar() {
  const [agenda, dadosDoMapa] = await Promise.all(['dados/agenda.json', 'mapa/mapa.json'].map(async (url) => {
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error(`${url}: ${resposta.status}`);
    return resposta.json();
  }));

  const lista = $('#lista');
  const paginaDoLugar = $('#pagina-do-lugar');
  const vistaDaAgenda = $('#vista-da-agenda');
  const rolagem = $('#rolagem');
  const botaoEstado = $('#ver-estado');

  const gaveta = criarGaveta($('#painel'), $('#puxador'), () => {
    if (!mapa) return;
    mapa.ajustarFolga();
    atualizarLista();
  });

  // "coberto" é o que a gaveta esconde do mapa; "margem" é o respiro em volta de cada enquadramento.
  const coberto = () => ({ top: 0, right: 0, left: 0, bottom: gaveta.coberto() });
  const margem = (estadoInteiro) => {
    if (gaveta.noCelular()) return estadoInteiro ? { top: 66, right: 4, bottom: 8, left: 4 } : { top: 140, right: 44, bottom: 40, left: 44 };
    return estadoInteiro ? { top: 34, right: 30, bottom: 34, left: 30 } : { top: 130, right: 90, bottom: 70, left: 90 };
  };

  let mapa = null;
  mapa = criarMapa($('#mapa'), dadosDoMapa, {
    coberto,
    margem,
    aoEscolherLugar: (id) => abrirLugar(id),
    aoMudarVista: () => {
      botaoEstado.hidden = mapa.noEstado() && !estado.cidade;
      atualizarLista();
    },
  });

  // ---------------------------------------------- o que está no recorte
  let itens = []; // a programação
  let lugares = []; // os lugares: o diretório inteiro ou os que a busca achou

  function recortar() {
    if (estado.busca) ({ itens, lugares } = buscar(agenda, estado.busca, agoraNoEs()));
    else {
      itens = programacao(agenda, { ...estado, lugar: null }, agoraNoEs());
      lugares = listaDeLugares(agenda, estado, agoraNoEs());
    }
  }

  // Um mastro por lugar, com a soma do que acontece nele. Sem programa, total 0: fica só o ícone.
  function lugaresNoMapa() {
    const mastros = new Map();
    if (estado.vista === 'programacao') {
      for (const item of itens) {
        const atual = mastros.get(item.lugar) || { total: 0, tipos: {} };
        atual.total += 1;
        atual.tipos[item.tipo] = (atual.tipos[item.tipo] || 0) + 1;
        mastros.set(item.lugar, atual);
      }
    }
    if (estado.vista === 'lugares' || estado.busca) for (const { id } of lugares) if (!mastros.has(id)) mastros.set(id, { total: 0 });
    if (estado.lugar && !mastros.has(estado.lugar)) mastros.set(estado.lugar, { total: 0 }); // o lugar aberto sempre tem o seu
    return [...mastros].map(([id, { total, tipos }]) => ({
      id,
      ...agenda.lugares[id],
      total,
      tipo: tipos ? Object.entries(tipos).sort((a, b) => b[1] - a[1])[0][0] : agenda.lugares[id].tipo,
    }));
  }

  function refazer() {
    recortar();
    mapa.mostrar(lugaresNoMapa());
    if (estado.lugar) mapa.escolher(estado.lugar, { voo: false });
    atualizarCalendario();
    atualizarLista();
  }

  const distancias = () => estado.posicao
    && new Map(Object.entries(agenda.lugares).map(([id, lugar]) => [id, distanciaKm(estado.posicao, lugar)]));

  // Com o mapa aproximado, a lista acompanha o pedaço que está na tela. Quem escolheu cidade, busca ou lista grande vê tudo.
  const seguindoOMapa = () => estado.vista === 'programacao' && !estado.busca && !estado.cidade && !estado.emLista && !mapa.noEstado();

  // O que dizer quando não sobra nada, e qual botão resolve.
  function semNada(seguindo) {
    if (estado.busca) return { titulo: `Não achei “${estado.busca}”.`, motivo: 'Tente outra palavra ou uma destas:', sugestoes: SUGESTOES };
    const nada = { titulo: 'Nenhum mastro de pé aqui.' };
    if (seguindo) return { ...nada, motivo: 'Neste pedaço do mapa não tem nada marcado para esse período.', botao: 'Ver o estado inteiro', acao: 'ver-estado' };
    if (estado.tipos.size || estado.gratis) return { ...nada, motivo: 'Com esses filtros não sobrou nada.', botao: 'Limpar filtros', acao: 'limpar' };
    if (estado.cidade && estado.periodo !== 'tudo') return { ...nada, motivo: `Não achei nada em ${estado.cidade} ${FRASES[estado.periodo]()}.`, botao: 'Ver o que vem depois', acao: 'ver-tudo' };
    if (estado.cidade) return { ...nada, motivo: `Não achei nada marcado em ${estado.cidade}.`, botao: 'Ver o estado inteiro', acao: 'ver-estado' };
    return { ...nada, motivo: 'Não achei nada marcado para esse período.', botao: 'Ver os próximos 7 dias', acao: 'ver-semana' };
  }

  function resumir(n, seguindo) {
    const onde = estado.busca ? `para “${estado.busca}”` : estado.cidade ? `em ${estado.cidade}` : seguindo ? 'neste pedaço do mapa' : 'no Espírito Santo';
    const [cima, baixo] = estado.vista === 'lugares' ? [n === 1 ? 'lugar' : 'lugares', onde]
      : estado.busca ? [n === 1 ? 'programa' : 'programas', onde]
        : [onde, FRASES[estado.periodo]()];
    $('#resumo').innerHTML = `<strong>${n}</strong> <span>${esc(cima)}<br>${esc(baixo)}</span>`;
    $('#total-programacao').textContent = estado.busca ? itens.length : '';
    $('#total-lugares').textContent = estado.busca ? lugares.length : '';
  }

  let listaNaTela = '';
  function atualizarLista() {
    if (estado.lugar) return; // a lista espera, do jeito que estava, atrás da página do lugar
    const seguindo = seguindoOMapa();
    const comum = { hoje: agoraNoEs().slice(0, 10), distancias: distancias(), grande: estado.emLista, semNada: semNada(seguindo) };
    let nova;
    if (estado.vista === 'lugares') {
      resumir(lugares.length, false);
      nova = desenharDiretorio({ ...comum, lugares });
    } else {
      const visiveis = seguindo ? mapa.visiveis(Object.entries(agenda.lugares).map(([id, l]) => ({ id, ...l }))) : null;
      const naVista = visiveis ? itens.filter((i) => visiveis.has(i.lugar)) : itens;
      resumir(naVista.length, seguindo);
      nova = desenharLista({ ...comum, itens: naVista, agenda, achados: estado.busca ? lugares : [] });
    }
    if (nova === listaNaTela) return; // nada mudou: preserva a rolagem e o foco
    listaNaTela = nova;
    lista.innerHTML = nova;
  }

  // ---------------------------------------------- página do lugar
  let antes = null; // como estavam o mapa, a gaveta e a rolagem quando o lugar foi aberto
  let vistaAntesDaBusca = null; // onde o mapa estava quando a busca o levou para outro canto

  const enderecoDe = (lugar, item) => {
    const url = new URL(window.location.pathname, window.location.href); // sem restos de outros links
    url.hash = item ? `${lugar}/${item}` : lugar;
    return url.href;
  };

  function desenharPagina() {
    const id = estado.lugar;
    paginaDoLugar.innerHTML = desenharLugar({
      lugar: agenda.lugares[id],
      itens: programacao(agenda, { periodo: 'tudo', lugar: id }, agoraNoEs()),
      pausadas: agenda.rotinas.filter((r) => r.pausa && r.lugar === id),
      hoje: agoraNoEs().slice(0, 10),
      itemAberto: estado.item,
      distancia: distancias()?.get(id),
      linkDoItem: (item) => enderecoDe(id, item.rotina || item.id),
    });
  }

  function abrirLugar(id, item = null, { registrar = true } = {}) {
    if (!agenda.lugares[id]) return;
    const vemDaLista = !estado.lugar;
    if (vemDaLista) {
      if (mapa.mexeram()) vistaAntesDaBusca = null;
      antes = { vista: mapa.guardarVista(), gaveta: gaveta.posicao, rolagem: rolagem.scrollTop };
    }
    estado.lugar = id;
    estado.item = item;
    aplicarModo();
    desenharPagina();
    vistaDaAgenda.hidden = true;
    paginaDoLugar.hidden = false;
    rolagem.scrollTop = 0;
    if (gaveta.noCelular() && gaveta.posicao === 'baixa') gaveta.ir('meia', { avisar: false });
    mapa.mostrar(lugaresNoMapa());
    mapa.escolher(id);
    if (registrar && vemDaLista) window.history.pushState({ daLista: true }, '', enderecoDe(id, item));
    else if (registrar) window.history.replaceState(window.history.state, '', enderecoDe(id, item));
    paginaDoLugar.querySelector('h2').focus({ preventScroll: true });
  }

  // Voltar devolve o mapa, a gaveta e a lista ao ponto em que estavam,
  // a não ser que a pessoa tenha saído passeando pelo mapa enquanto isso.
  function fecharLugar() {
    const { lugar, item } = estado;
    estado.lugar = null;
    estado.item = null;
    aplicarModo();
    mapa.escolher(null);
    paginaDoLugar.hidden = true;
    vistaDaAgenda.hidden = false;
    mapa.mostrar(lugaresNoMapa());
    if (antes && !mapa.mexeram()) {
      if (gaveta.noCelular()) gaveta.ir(antes.gaveta, { avisar: false });
      rolagem.scrollTop = antes.rolagem;
      mapa.voltarPara(antes.vista);
    } else {
      rolagem.scrollTop = 0;
      atualizarLista();
    }
    antes = null;
    const deOnde = item ? `[data-item="${CSS.escape(item)}"]` : `.item-do-lugar[data-lugar="${CSS.escape(lugar)}"]`;
    lista.querySelector(deOnde)?.focus({ preventScroll: true });
  }

  // Quem abriu pela lista volta pelo histórico, como o botão do celular; quem chegou por um link, não tem para onde voltar.
  function voltarParaLista() {
    if (window.history.state?.daLista) window.history.back(); // o popstate fecha a página do lugar
    else fecharSemHistorico();
  }
  function fecharSemHistorico() {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    fecharLugar();
  }

  // ---------------------------------------------- programação ou lugares, mapa ou lista grande
  const abas = document.querySelectorAll('button[data-vista]');
  function escolherVista(vista) {
    estado.vista = vista;
    raiz.dataset.vista = vista;
    for (const aba of abas) aba.setAttribute('aria-pressed', String(aba.dataset.vista === vista));
    rolagem.scrollTop = 0;
    refazer();
  }
  for (const aba of abas) aba.addEventListener('click', () => escolherVista(aba.dataset.vista));

  // Com um lugar aberto, a lista grande dá espaço ao mapa; ao voltar, ela reaparece.
  const botaoModo = $('#trocar-modo');
  function aplicarModo() {
    const modo = estado.emLista && !estado.lugar ? 'lista' : 'mapa';
    raiz.dataset.modo = modo;
    botaoModo.innerHTML = modo === 'lista' ? `${icone('mapa')}Ver no mapa` : `${icone('lista')}Ver em lista`;
  }
  function trocarModo(emLista) {
    estado.emLista = emLista;
    aplicarModo();
    abrirCalendario(emLista);
    rolagem.scrollTop = 0;
    atualizarLista();
  }
  botaoModo.addEventListener('click', () => {
    const abrirLista = raiz.dataset.modo === 'mapa';
    if (estado.lugar) fecharSemHistorico();
    trocarModo(abrirLista);
  });
  window.matchMedia('(max-width: 859px)').addEventListener('change', (e) => {
    if (e.matches && estado.emLista) trocarModo(false);
  });

  // ---------------------------------------------- filtros
  $('#tipos').innerHTML = Object.entries(TIPOS).map(([id, { nome, inteiro, cor }]) => `
    <button type="button" class="tipo" data-tipo="${id}" aria-pressed="false" aria-label="${inteiro}" title="${inteiro}" style="--cor:${cor}">
      <span class="medalha">${icone(id)}</span><span>${nome}</span>
    </button>`).join('');
  $('#tipos').addEventListener('click', (e) => {
    const botao = e.target.closest('[data-tipo]');
    if (!botao) return;
    const { tipo } = botao.dataset;
    if (!estado.tipos.delete(tipo)) estado.tipos.add(tipo);
    marcarTipos();
    refazer();
  });
  function marcarTipos() {
    $('#tipos').classList.toggle('escolhendo', estado.tipos.size > 0);
    for (const b of document.querySelectorAll('[data-tipo]')) b.setAttribute('aria-pressed', String(estado.tipos.has(b.dataset.tipo)));
  }

  $('#periodos').addEventListener('change', (e) => {
    escolherPeriodo(e.target.value);
    rolagem.scrollTop = 0;
    refazer();
  });
  $('#so-gratis').addEventListener('change', (e) => {
    estado.gratis = e.target.checked;
    refazer();
  });

  const campoCidade = $('#cidade');
  campoCidade.insertAdjacentHTML('beforeend', cidades(agenda).map(({ nome, total }) => `<option value="${esc(nome)}">${esc(nome)} (${total})</option>`).join(''));
  campoCidade.addEventListener('change', () => {
    escolherCidade(campoCidade.value);
    rolagem.scrollTop = 0;
    refazer();
    if (estado.cidade) mapa.irParaLugares(Object.values(agenda.lugares).filter((l) => l.cidade === estado.cidade));
    else mapa.verEstado();
  });
  function escolherCidade(nome) {
    estado.cidade = nome;
    campoCidade.value = nome;
    campoCidade.classList.toggle('escolhida', Boolean(nome));
    botaoEstado.hidden = mapa.noEstado() && !nome;
  }

  // ---------------------------------------------- escolher um dia
  const botaoDoDia = $('#abrir-calendario');
  const calendario = criarCalendario($('#calendario'), {
    contar: (de, ate) => contarPorDia(agenda, { tipos: estado.tipos, gratis: estado.gratis, cidade: estado.cidade }, de, ate, agoraNoEs()),
    ultimoDia: agenda.eventos.map((e) => e.inicio.slice(0, 10)).sort().pop(),
    aoEscolher: (dia) => {
      escolherPeriodo('dia', dia);
      if (!estado.emLista) abrirCalendario(false);
      rolagem.scrollTop = 0;
      refazer();
      if (!estado.emLista) botaoDoDia.focus({ preventScroll: true });
    },
  });
  const calendarioAberto = () => !$('#calendario').hidden;
  function atualizarCalendario() {
    if (calendarioAberto()) calendario.mostrar(estado.dia, agoraNoEs().slice(0, 10));
  }
  function abrirCalendario(abrir) {
    $('#calendario').hidden = !abrir;
    botaoDoDia.setAttribute('aria-expanded', String(abrir));
    atualizarCalendario();
  }
  botaoDoDia.addEventListener('click', () => {
    if (gaveta.noCelular() && !calendarioAberto()) gaveta.ir('cheia');
    abrirCalendario(!calendarioAberto());
  });

  function escolherPeriodo(periodo, dia = null) {
    estado.periodo = periodo;
    estado.dia = dia;
    for (const opcao of document.querySelectorAll('#periodos input')) opcao.checked = opcao.value === periodo;
    botaoDoDia.classList.toggle('escolhido', Boolean(dia));
    botaoDoDia.querySelector('span').textContent = dia ? dataCurta(dia).split(', ')[1] : 'Dia';
    botaoDoDia.setAttribute('aria-label', dia ? `Dia escolhido: ${nesteDia(dia).slice(3)}. Trocar` : 'Escolher um dia');
    if (!dia && !estado.emLista) abrirCalendario(false);
  }

  // ---------------------------------------------- busca
  const campo = $('#busca');
  let esperaDaBusca = null;
  let esperaDoVoo = null;
  function aplicarBusca(texto) {
    const nova = texto.trim();
    $('#limpar-busca').hidden = !texto;
    if (nova === estado.busca) return;
    if (estado.lugar) fecharSemHistorico();
    estado.busca = nova;
    raiz.toggleAttribute('data-buscando', Boolean(nova));
    rolagem.scrollTop = 0;
    if (!nova && vistaAntesDaBusca) {
      if (!mapa.mexeram()) mapa.voltarPara(vistaAntesDaBusca);
      vistaAntesDaBusca = null;
    }
    refazer();
    // Se nada do que foi achado está na tela, o mapa vai até lá, quando a pessoa para de digitar. Limpar a busca desfaz a viagem.
    clearTimeout(esperaDoVoo);
    esperaDoVoo = setTimeout(() => {
      const achados = lugaresNoMapa();
      if (!estado.busca || estado.lugar || !achados.length || mapa.visiveis(achados).size) return;
      if (!vistaAntesDaBusca) vistaAntesDaBusca = mapa.guardarVista();
      mapa.irParaLugares(achados);
    }, 700);
  }
  function buscarPor(texto) {
    campo.value = texto;
    clearTimeout(esperaDaBusca);
    aplicarBusca(texto);
  }
  campo.addEventListener('input', () => {
    clearTimeout(esperaDaBusca);
    esperaDaBusca = setTimeout(() => aplicarBusca(campo.value), 160);
  });
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      buscarPor(campo.value);
      if (gaveta.noCelular()) campo.blur(); // recolhe o teclado e mostra os resultados
    } else if (e.key === 'Escape') buscarPor('');
  });
  campo.addEventListener('focus', () => {
    if (gaveta.noCelular()) gaveta.ir('cheia', { avisar: false });
  });
  $('#limpar-busca').addEventListener('click', () => {
    buscarPor('');
    campo.focus();
  });

  // ---------------------------------------------- cliques dentro do painel
  const acoes = {
    voltar: voltarParaLista,
    'ver-estado': verEstado,
    'ver-semana': () => {
      escolherPeriodo('semana');
      refazer();
    },
    'ver-tudo': () => {
      escolherPeriodo('tudo');
      refazer();
    },
    limpar: () => {
      estado.tipos.clear();
      estado.gratis = false;
      $('#so-gratis').checked = false;
      marcarTipos();
      refazer();
    },
    buscar: (botao) => buscarPor(botao.dataset.texto),
    'ver-lugares': () => escolherVista('lugares'),
    'abrir-menu': (botao) => {
      const opcoes = botao.parentElement.querySelector('.menu__opcoes');
      opcoes.hidden = !opcoes.hidden;
      botao.setAttribute('aria-expanded', String(!opcoes.hidden));
    },
    'baixar-ics': (botao) => {
      const item = programacao(agenda, { periodo: 'tudo', lugar: estado.lugar }, agoraNoEs()).find((i) => i.id === botao.dataset.item);
      const endereco = URL.createObjectURL(new Blob([arquivoIcs(item, agenda.lugares[item.lugar])], { type: 'text/calendar' }));
      const link = Object.assign(document.createElement('a'), { href: endereco, download: `${item.id}.ics` });
      link.click();
      setTimeout(() => URL.revokeObjectURL(endereco), 4000);
    },
    'pular-para': (botao) => {
      const suave = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      document.getElementById(`dia-${botao.dataset.dia}`).scrollIntoView({ behavior: suave, block: 'start' });
    },
  };
  $('#painel').addEventListener('click', (e) => {
    const acao = e.target.closest('[data-acao]');
    if (acao) {
      acoes[acao.dataset.acao](acao);
      return;
    }
    const alvo = e.target.closest('.item, .item-do-lugar');
    if (alvo) abrirLugar(alvo.dataset.lugar, alvo.dataset.item);
  });

  // Passar o mouse na lista faz o mastro certo acenar.
  lista.addEventListener('pointerover', (e) => {
    const alvo = e.target.closest('[data-lugar]');
    mapa.destacar(alvo ? alvo.dataset.lugar : null);
  });
  lista.addEventListener('pointerleave', () => mapa.destacar(null));

  // Rolar a lista com a gaveta baixa é pedir mais espaço: ela sobe sozinha.
  rolagem.addEventListener('scroll', () => {
    if (gaveta.noCelular() && gaveta.posicao === 'baixa' && rolagem.scrollTop > 10) gaveta.ir('meia');
    // Com o título do lugar fora da vista, a barra do topo assume o nome.
    const titulo = !paginaDoLugar.hidden && paginaDoLugar.querySelector('h2');
    if (titulo) $('#barra-do-lugar').classList.toggle('rolou', titulo.getBoundingClientRect().bottom < rolagem.getBoundingClientRect().top + 44);
  }, { passive: true });

  // ---------------------------------------------- botões do mapa
  function verEstado() {
    antes = null;
    vistaAntesDaBusca = null;
    if (estado.lugar) voltarParaLista();
    if (gaveta.noCelular()) gaveta.ir('baixa', { avisar: false });
    if (estado.cidade) {
      escolherCidade('');
      refazer();
    }
    mapa.verEstado();
  }
  botaoEstado.addEventListener('click', verEstado);
  $('#aproximar').addEventListener('click', (e) => mapa.aproximar(1, e));
  $('#afastar').addEventListener('click', (e) => mapa.aproximar(-1, e));
  $('#ver-mapa').addEventListener('click', () => gaveta.ir(estado.lugar ? 'meia' : 'baixa'));

  let apagarRecado = null;
  function recado(texto) {
    const el = $('#recado');
    el.textContent = texto;
    el.classList.add('visivel');
    clearTimeout(apagarRecado);
    apagarRecado = setTimeout(() => el.classList.remove('visivel'), 6000);
  }

  // Perto de mim: no mapa, voa para a vizinhança; no diretório, também põe os lugares em ordem de distância.
  const botoesDePerto = document.querySelectorAll('.perto');
  const ocupar = (sim) => botoesDePerto.forEach((b) => b.setAttribute('aria-busy', String(sim)));
  function marcarPosicao(posicao) {
    estado.posicao = posicao;
    $('#perto-na-lista').setAttribute('aria-pressed', String(Boolean(posicao)));
  }
  function pertoDeMim() {
    if (!window.isSecureContext || !navigator.geolocation) {
      recado('O navegador só libera a localização quando o site está em endereço seguro (https).');
      return;
    }
    ocupar(true);
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      ocupar(false);
      const aqui = { lat: coords.latitude, lon: coords.longitude };
      const perto = lugaresNoMapa().map((l) => ({ ...l, km: distanciaKm(aqui, l) })).sort((a, b) => a.km - b.km);
      if (!perto.length) {
        recado('Nada marcado nesse período para medir a distância.');
        return;
      }
      if (perto[0].km > 120) {
        recado('Você parece estar longe do Espírito Santo. Deixei o estado inteiro na tela.');
        mapa.verEstado();
        return;
      }
      marcarPosicao(aqui);
      mapa.marcarVoce(aqui);
      antes = null;
      vistaAntesDaBusca = null;
      if (estado.lugar) voltarParaLista();
      rolagem.scrollTop = 0;
      atualizarLista();
      mapa.irParaPerto(aqui, perto.slice(0, 5));
      recado(`O mais perto: ${perto[0].nome}, ${perto[0].km < 1 ? 'a menos de 1 km' : `a ${Math.round(perto[0].km)} km`}.`);
    }, (erro) => {
      ocupar(false);
      recado(erro.code === 1 ? 'Sem a sua permissão não dá para saber o que está perto.' : 'Não consegui a sua localização agora. Tente de novo.');
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  }
  $('#perto').addEventListener('click', pertoDeMim);
  $('#perto-na-lista').addEventListener('click', () => {
    if (!estado.posicao) {
      pertoDeMim();
      return;
    }
    marcarPosicao(null);
    atualizarLista();
  });

  // ---------------------------------------------- abertura
  $('#coleta').textContent = `Dados coletados em ${dataPorExtenso(agenda.coletadoEm)} de ${agenda.coletadoEm.slice(0, 4)}.`;
  $('#creditos').innerHTML = Object.values(agenda.lugares).filter((l) => l.foto).sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR'))
    .map(({ nome, foto }) => `<li>${esc(nome)}: ${creditoDaFoto(foto)}</li>`).join('');
  aplicarModo();
  refazer();

  function abrirPeloEndereco() {
    const [lugar, item = null] = decodeURIComponent(window.location.hash.slice(1)).split('/');
    if (agenda.lugares[lugar]) {
      if (lugar !== estado.lugar || item !== estado.item) abrirLugar(lugar, item, { registrar: false });
    } else if (!lugar && estado.lugar) fecharLugar();
  }
  window.addEventListener('popstate', abrirPeloEndereco);
  window.addEventListener('hashchange', abrirPeloEndereco);
  abrirPeloEndereco();

  // A noite vai passando: de tempos em tempos, o que acabou sai da lista.
  setInterval(() => {
    if (estado.dia && estado.dia < agoraNoEs().slice(0, 10)) escolherPeriodo('semana');
    if (!estado.lugar) refazer();
  }, 5 * 60 * 1000);

  raiz.classList.add('pronto');
  if (window.location.hostname === 'localhost') window.mastro = { mapa, estado, gaveta }; // para testes
}

iniciar().catch((erro) => {
  console.error(erro);
  $('#lista').innerHTML = '<div class="vazio"><p class="vazio__titulo">A programação não carregou.</p><p>Confira a internet e recarregue a página.</p></div>';
});
