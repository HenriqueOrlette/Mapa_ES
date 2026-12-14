// Regras da agenda: datas, filtros e textos. Não mexe na tela nem no mapa.
// Datas e horas são textos no fuso do ES ('2026-12-15T20:00'), que se comparam em ordem alfabética.

// nome: o que cabe debaixo do ícone. inteiro: o nome por extenso, para leitor de tela, títulos e busca.
export const TIPOS = {
  musica: { nome: 'Música', inteiro: 'Shows e concertos', cor: '#d5472d' },
  samba: { nome: 'Samba', inteiro: 'Samba e pagode', cor: '#b51f5e' },
  rima: { nome: 'Rima', inteiro: 'Batalhas de rima e hip hop', cor: '#2f2b3a' },
  festa: { nome: 'Festa', inteiro: 'Festas e baladas', cor: '#b85c00' },
  feira: { nome: 'Feira', inteiro: 'Feiras e encontros', cor: '#66700f' },
  teatro: { nome: 'Teatro', inteiro: 'Teatro, dança e humor', cor: '#7a4aa0' },
  cinema: { nome: 'Cinema', inteiro: 'Cinema', cor: '#1f4e79' },
  exposicao: { nome: 'Expo', inteiro: 'Exposições e museus', cor: '#22745c' },
  letras: { nome: 'Letras', inteiro: 'Literatura e oficinas', cor: '#1c6f9f' },
  tradicao: { nome: 'Tradição', inteiro: 'Festas tradicionais', cor: '#8a4b22' },
};

const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const SEMANA_CURTA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const maiuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);

// ---------------------------------------------------------------- datas
export function agoraNoEs(data = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(data);
  const p = Object.fromEntries(partes.map(({ type, value }) => [type, value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

const comoUtc = (dia) => new Date(`${dia}T12:00:00Z`);
export const somarDias = (dia, n) => new Date(comoUtc(dia).getTime() + n * 864e5).toISOString().slice(0, 10);
export const diaDaSemana = (dia) => comoUtc(dia).getUTCDay();
const numeroDoDia = (dia) => Number(dia.slice(8, 10));
const nomeDoMes = (dia) => MESES[Number(dia.slice(5, 7)) - 1];

export function horaBonita(hora) {
  if (!hora) return '';
  const [h, m] = hora.split(':');
  return `${Number(h)}h${m === '00' ? '' : m}`;
}

export function tituloDoDia(dia, hoje) {
  const semana = SEMANA[diaDaSemana(dia)];
  const resto = `${numeroDoDia(dia)} de ${nomeDoMes(dia)}`;
  if (dia === hoje) return { forte: 'Hoje', resto: `${semana}, ${resto}` };
  if (dia === somarDias(hoje, 1)) return { forte: 'Amanhã', resto: `${semana}, ${resto}` };
  return { forte: maiuscula(semana), resto };
}

// "na sexta, 18 de dezembro"
export const nesteDia = (dia) => `${[0, 6].includes(diaDaSemana(dia)) ? 'no' : 'na'} ${SEMANA[diaDaSemana(dia)]}, ${dataPorExtenso(dia)}`;
export const dataCurta = (dia) => `${SEMANA_CURTA[diaDaSemana(dia)]}, ${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
export const dataPorExtenso = (dia) => `${numeroDoDia(dia) === 1 ? '1º' : numeroDoDia(dia)} de ${nomeDoMes(dia)}`;
const dataComAno = (dia, hoje = agoraNoEs()) => `${dataPorExtenso(dia)}${dia.slice(0, 4) > hoje.slice(0, 4) ? ` de ${dia.slice(0, 4)}` : ''}`;
export const nomeDoMesComAno = (dia) => `${nomeDoMes(dia)} de ${dia.slice(0, 4)}`;

// ---------------------------------------------------------------- períodos
export function intervalo(periodo, hoje, dia = hoje) {
  if (periodo === 'hoje') return { de: hoje, ate: hoje };
  if (periodo === 'dia') return { de: dia, ate: dia };
  if (periodo === 'semana') return { de: hoje, ate: somarDias(hoje, 6) };
  if (periodo === 'fds') {
    const ds = diaDaSemana(hoje); // sexta a domingo; se já começou, o que falta dele
    const domingo = somarDias(hoje, ds === 0 ? 0 : 7 - ds);
    const sexta = somarDias(domingo, -2);
    return { de: hoje > sexta ? hoje : sexta, ate: domingo };
  }
  return { de: hoje, ate: '9999-12-31' };
}

// Sem hora de término na fonte, o evento sai da lista três horas depois de começar.
function terminou(evento, agora) {
  if (evento.inicio.length === 10) return evento.inicio < agora.slice(0, 10);
  if (evento.fim) return evento.fim < agora;
  const [h, m] = evento.inicio.slice(11).split(':').map(Number);
  const fim = h + 3 >= 24 ? `${evento.inicio.slice(0, 10)}T23:59` : `${evento.inicio.slice(0, 10)}T${String(h + 3).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  return fim < agora;
}

// ---------------------------------------------------------------- rotinas: o que se repete
// Nesses dias quase tudo fecha ou muda: rotinas e museus só aparecem se a fonte confirmar a data.
const DIAS_INCERTOS = new Set(['12-24', '12-25', '12-31', '01-01']);

// semanas: [3] = terceira do mês; [-1] = última. datas: lista fechada. Sem nenhum dos dois, é toda semana.
export function rotinaAcontece(rotina, dia) {
  if (rotina.exceto?.includes(dia)) return false;
  if (rotina.datas) return rotina.datas.includes(dia);
  if (DIAS_INCERTOS.has(dia.slice(5)) || !rotina.dias.includes(diaDaSemana(dia))) return false;
  if (!rotina.semanas) return true;
  const ehAUltima = somarDias(dia, 7).slice(0, 7) !== dia.slice(0, 7);
  return rotina.semanas.includes(Math.ceil(numeroDoDia(dia) / 7)) || (ehAUltima && rotina.semanas.includes(-1));
}

// ---------------------------------------------------------------- a programação de um recorte
// Cada item: { id, classe: 'evento' | 'rotina' | 'exposicao', dia, hora, ... }
export function programacao(agenda, {
  periodo = 'semana', dia: diaEscolhido, tipos = new Set(), gratis = false, lugar = null, cidade = '',
} = {}, agora = agoraNoEs()) {
  const hoje = agora.slice(0, 10);
  const { de, ate } = intervalo(periodo, hoje, diaEscolhido);
  const serve = (item) => (!tipos.size || tipos.has(item.tipo)) && (!gratis || item.preco.gratis)
    && (!lugar || item.lugar === lugar) && (!cidade || agenda.lugares[item.lugar].cidade === cidade);
  const itens = [];

  for (const evento of agenda.eventos) {
    if (!serve(evento) || terminou(evento, agora)) continue;
    const comecou = evento.inicio.slice(0, 10);
    const ultimo = evento.fim ? evento.fim.slice(0, 10) : comecou;
    const primeiro = comecou < hoje ? hoje : comecou; // já começou e ainda não acabou
    if (primeiro > ate || ultimo < de || (primeiro < de && ultimo <= somarDias(comecou, 1))) continue;
    const dia = primeiro < de ? de : primeiro;
    const emAndamento = comecou < dia;
    itens.push({ ...evento, classe: 'evento', dia, hora: emAndamento ? null : evento.inicio.slice(11) || null, emAndamento });
  }

  // No recorte "tudo", o que é semanal aparece só na próxima semana, e o que é mensal, só na próxima vez.
  const tudo = periodo === 'tudo';
  for (const rotina of agenda.rotinas) {
    if (rotina.pausa || !serve(rotina)) continue;
    const rara = Boolean(rotina.semanas || rotina.datas);
    const fim = tudo ? somarDias(hoje, rara ? 70 : 6) : ate; // 70 dias: dá para achar a próxima mesmo quando um mês é pulado
    const acaba = rotina.fim > (rotina.hora || '') ? rotina.fim : '23:30';
    for (let dia = de; dia <= fim; dia = somarDias(dia, 1)) {
      if (!rotinaAcontece(rotina, dia) || (dia === hoje && agora.slice(11) >= acaba)) continue;
      itens.push({ ...rotina, id: `${rotina.id}-${dia.slice(5).replace('-', '')}`, rotina: rotina.id, classe: 'rotina', dia });
      if (tudo && rara) break;
    }
  }

  for (const expo of agenda.exposicoes) {
    const acaba = expo.ate || '9999-12-31'; // sem data para acabar: acervo permanente
    if (!serve(expo) || acaba < de) continue;
    const fim = ate < acaba ? ate : acaba;
    let abre = null;
    for (let dia = de, n = 0; dia <= fim && n < 9 && !abre; dia = somarDias(dia, 1), n++) {
      const horario = expo.horarios ? expo.horarios[diaDaSemana(dia)] : ['', '24:00'];
      if (horario && !DIAS_INCERTOS.has(dia.slice(5)) && !(dia === hoje && agora.slice(11) >= horario[1])) abre = dia;
    }
    if (abre) itens.push({ ...expo, classe: 'exposicao', dia: abre, hora: null });
  }

  return itens.sort((a, b) => a.dia.localeCompare(b.dia) || (a.hora || '24:00').localeCompare(b.hora || '24:00') || a.titulo.localeCompare(b.titulo));
}

// Quantos programas cada dia tem, para o calendário: o mesmo total que a lista mostra ao escolher o dia.
export function contarPorDia(agenda, filtros, de, ate, agora = agoraNoEs()) {
  const dias = new Map();
  for (let dia = de; dia <= ate; dia = somarDias(dia, 1)) {
    dias.set(dia, programacao(agenda, { ...filtros, periodo: 'dia', dia }, agora).length);
  }
  return dias;
}

// ---------------------------------------------------------------- lugares
const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

// Todos os lugares, com a próxima coisa que acontece em cada um. Quem está em recesso também aparece.
export function listaDeLugares(agenda, { tipos = new Set(), cidade = '' } = {}, agora = agoraNoEs()) {
  const porLugar = new Map(Object.keys(agenda.lugares).map((id) => [id, { itens: [], pausadas: [], tipos: new Set([agenda.lugares[id].tipo]) }]));
  for (const item of programacao(agenda, { periodo: 'tudo' }, agora)) porLugar.get(item.lugar).itens.push(item);
  for (const item of [...agenda.eventos, ...agenda.exposicoes, ...agenda.rotinas]) porLugar.get(item.lugar).tipos.add(item.tipo);
  for (const rotina of agenda.rotinas) if (rotina.pausa) porLugar.get(rotina.lugar).pausadas.push(rotina);
  return [...porLugar]
    .map(([id, resto]) => ({ id, ...agenda.lugares[id], ...resto, proximo: resto.itens.find((i) => i.classe !== 'exposicao') || resto.itens[0] || null }))
    .filter((l) => (!cidade || l.cidade === cidade) && (!tipos.size || [...tipos].some((t) => l.tipos.has(t))))
    .sort(porNome);
}

// As cidades da agenda, da que tem mais lugares para a que tem menos.
export function cidades(agenda) {
  const vezes = new Map();
  for (const { cidade } of Object.values(agenda.lugares)) vezes.set(cidade, (vezes.get(cidade) || 0) + 1);
  return [...vezes].map(([nome, total]) => ({ nome, total })).sort((a, b) => b.total - a.total || porNome(a, b));
}

// ---------------------------------------------------------------- busca
const semAcento = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase();
const palavras = (texto) => semAcento(texto).split(/[^a-z0-9]+/).filter(Boolean);
const LIGACAO = new Set(['a', 'o', 'e', 'as', 'os', 'de', 'da', 'do', 'das', 'dos', 'em', 'na', 'no', 'nas', 'nos', 'para', 'com']);

// Quem procura "rap" quer batalha de rima; quem procura "disco" quer vinil.
const PARECIDAS = {
  rap: ['rima'], hip: ['rima'], hop: ['rima'], hiphop: ['rima'], mc: ['rima'], freestyle: ['rima'], slam: ['rima'],
  disco: ['vinil'], lp: ['vinil'], bazar: ['brecho'], usado: ['brecho', 'antiguidade'],
  congo: ['benedito', 'mastro'], rock: ['carnarock', 'metal'], pagode: ['samba'], balada: ['festa'], filme: ['cinema'], museu: ['exposico'], arte: ['exposico'], mostra: ['exposico'],
  show: ['musica', 'samba'], banda: ['musica'], humor: ['stand'], comedia: ['stand', 'comedy'], standup: ['stand'],
  crianca: ['infantil', 'familia', 'mirim'], livro: ['literatura'], virada: ['reveillon'], gratuito: ['gratis'], geek: ['rpg', 'tabuleiro'], jogo: ['rpg', 'xadrez'],
};

// Cada palavra digitada tem de ser o começo de alguma palavra do texto; o plural não atrapalha.
function procurador(texto) {
  const todas = palavras(texto);
  const uteis = todas.filter((p) => !LIGACAO.has(p));
  const termos = (uteis.length ? uteis : todas).map((p) => {
    const raiz = p.length > 3 ? p.replace(/s$/, '') : p;
    return [raiz, ...(PARECIDAS[raiz] || [])];
  });
  return (...textos) => {
    const onde = ` ${palavras(textos.filter(Boolean).join(' ')).join(' ')}`;
    return termos.length > 0 && termos.every((opcoes) => opcoes.some((t) => onde.includes(` ${t}`)));
  };
}

const textoDoLugar = (l) => [l.nome, l.bairro, l.cidade, l.endereco];
const nomesDoTipo = (tipo) => `${TIPOS[tipo].nome} ${TIPOS[tipo].inteiro}`;

// Procura em toda a programação e em todos os lugares, sem ligar para os outros filtros.
// peso do lugar: 0 se a busca bate no nome dele, 1 se bate numa rotina ou no Instagram, 2 se só no bairro, na cidade ou no tipo.
export function buscar(agenda, texto, agora = agoraNoEs()) {
  const acha = procurador(texto);
  const hoje = agora.slice(0, 10);
  const itens = programacao(agenda, { periodo: 'tudo' }, agora).filter((item) => acha(
    item.titulo, item.detalhe, item.preco.texto, nomesDoTipo(item.tipo), ...textoDoLugar(agenda.lugares[item.lugar]),
    item.classe === 'exposicao' ? '' : `${SEMANA[diaDaSemana(item.dia)]} ${nomeDoMes(item.dia)}`,
    item.dia === hoje ? 'hoje' : item.dia === somarDias(hoje, 1) ? 'amanhã' : '',
  )).filter((item, i, achados) => !item.rotina || achados.findIndex((outro) => outro.rotina === item.rotina) === i); // da rotina, só a próxima vez
  const quandoAbre = (l) => l.proximo?.dia || '9999'; // quem tem programação marcada vem antes de quem está em recesso
  const rotinasDe = (l) => agenda.rotinas.filter((r) => r.lugar === l.id).map((r) => r.titulo);
  const lugares = listaDeLugares(agenda, {}, agora)
    .filter((l) => acha(...textoDoLugar(l), ...(l.instagram || []), ...rotinasDe(l), ...[...l.tipos].map(nomesDoTipo)))
    .map((l) => ({ ...l, peso: acha(l.nome) ? 0 : acha(...rotinasDe(l), ...(l.instagram || [])) ? 1 : 2 }))
    .sort((a, b) => a.peso - b.peso || quandoAbre(a).localeCompare(quandoAbre(b)) || porNome(a, b));
  return { itens, lugares };
}

// ---------------------------------------------------------------- textos
function listaDeDias(dias) {
  const seguidos = dias.every((d, i) => i === 0 || d === dias[i - 1] + 1);
  if (dias.length > 2 && seguidos) return `de ${SEMANA[dias[0]]} a ${SEMANA[dias[dias.length - 1]]}`;
  const nomes = dias.map((d) => `${SEMANA[d]}s`);
  return nomes.length === 1 ? nomes[0] : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
}

// "3º sábado", "2ª sexta", "última sexta"
const naSemana = (n, dia) => {
  const feminino = dia >= 1 && dia <= 5;
  const vez = n === -1 ? `últim${feminino ? 'a' : 'o'}` : `${n}${feminino ? 'ª' : 'º'}`;
  return `${vez} ${SEMANA[dia]}`;
};

// ['2026-12-17', '2026-12-18', '2026-12-23'] vira "17 e 18/12 e 23/12"
function listaDeDatas(datas) {
  const blocos = [];
  for (const dia of datas) {
    const bloco = blocos[blocos.length - 1];
    const ultimo = bloco?.[bloco.length - 1];
    if (ultimo && somarDias(ultimo, 1) === dia && ultimo.slice(0, 7) === dia.slice(0, 7)) bloco.push(dia);
    else blocos.push([dia]);
  }
  const textos = blocos.map((b) => {
    const mes = Number(b[0].slice(5, 7));
    const [a, z] = [numeroDoDia(b[0]), numeroDoDia(b[b.length - 1])];
    return a === z ? `${a}/${mes}` : `${a} ${z === a + 1 ? 'e' : 'a'} ${z}/${mes}`;
  });
  return textos.length === 1 ? textos[0] : `${textos.slice(0, -1).join(', ')} e ${textos[textos.length - 1]}`;
}

export function diasDaRotina({ dias, semanas, datas }) {
  if (datas) return `Dias ${listaDeDatas(datas)}`;
  if (semanas) return maiuscula(`${semanas.map((n) => naSemana(n, dias[0])).join(' e ')} do mês`);
  return dias.length ? maiuscula(listaDeDias(dias)) : '';
}

export function quandoDaRotina(rotina) {
  const { hora, fim } = rotina;
  const horario = !hora ? 'sem horário divulgado' : fim ? `das ${horaBonita(hora)} às ${horaBonita(fim)}` : `a partir das ${horaBonita(hora)}`;
  return [diasDaRotina(rotina), horario].filter(Boolean).join(', ');
}

// {2:['10:00','18:00'],3:[...]} vira "ter a sex, 10h às 18h; sáb e dom, 10h às 16h"
export function horarioDaExposicao(expo) {
  if (!expo.horarios) return expo.horarioTexto || 'Horário não divulgado';
  const ordem = [1, 2, 3, 4, 5, 6, 0].filter((d) => expo.horarios[d]);
  const blocos = [];
  for (const d of ordem) {
    const texto = expo.horarios[d].map(horaBonita).join(' às ');
    const ultimo = blocos[blocos.length - 1];
    if (ultimo && ultimo.texto === texto && (ultimo.dias[ultimo.dias.length - 1] + 1) % 7 === d) ultimo.dias.push(d);
    else blocos.push({ texto, dias: [d] });
  }
  return blocos.map(({ dias, texto }) => {
    const nomes = dias.map((d) => SEMANA_CURTA[d]);
    const quais = nomes.length > 2 ? `${nomes[0]} a ${nomes[nomes.length - 1]}` : nomes.join(' e ');
    return `${quais}, ${texto}`;
  }).join('; ');
}

export function quandoDoItem(item) {
  if (item.classe === 'exposicao') return item.ate ? `Em cartaz até ${dataComAno(item.ate)}` : 'Acervo permanente';
  if (item.classe === 'rotina') return quandoDaRotina(item);
  const dia = dataCurta(item.inicio.slice(0, 10));
  if (item.fim && item.fim.slice(0, 10) > somarDias(item.inicio.slice(0, 10), 1)) return `De ${dia} a ${dataCurta(item.fim.slice(0, 10))}`;
  if (item.inicio.length === 10) return `${maiuscula(dia)}, horário não divulgado`;
  const fim = item.fim && item.fim.slice(0, 10) === item.inicio.slice(0, 10) ? ` às ${horaBonita(item.fim.slice(11))}` : '';
  return `${maiuscula(dia)}, ${fim ? 'das ' : ''}${horaBonita(item.inicio.slice(11))}${fim}`;
}

// ---------------------------------------------------------------- calendário e compartilhamento
function inicioEFim(item) {
  if (item.classe === 'evento' && item.inicio.length > 10) {
    let { fim } = item;
    if (!fim) {
      const data = new Date(`${item.inicio}:00Z`);
      fim = new Date(data.getTime() + 2 * 36e5).toISOString().slice(0, 16);
    }
    return { inicio: item.inicio, fim, diaInteiro: false };
  }
  if (item.classe === 'rotina' && item.hora) {
    const data = new Date(`${item.dia}T${item.hora}:00Z`);
    const fim = item.fim > item.hora ? `${item.dia}T${item.fim}` : new Date(data.getTime() + 3 * 36e5).toISOString().slice(0, 16);
    return { inicio: `${item.dia}T${item.hora}`, fim, diaInteiro: false };
  }
  return { inicio: item.dia, fim: somarDias(item.dia, 1), diaInteiro: true };
}

const compacta = (texto) => (texto.length === 10 ? texto.replace(/-/g, '') : `${texto.replace(/[-:]/g, '')}00`);
const endereco = (lugar) => `${lugar.nome}, ${lugar.endereco}, ${lugar.bairro}, ${lugar.cidade} - ES`;
const observacoes = (item) => [item.detalhe, item.preco.texto, item.aviso, `Fonte: ${item.fonte.nome} ${item.fonte.url}`].filter(Boolean);

export function linkGoogleAgenda(item, lugar) {
  const { inicio, fim } = inicioEFim(item);
  const url = new URL('https://calendar.google.com/calendar/render');
  url.search = new URLSearchParams({
    action: 'TEMPLATE',
    text: item.titulo,
    dates: `${compacta(inicio)}/${compacta(fim)}`,
    ctz: 'America/Sao_Paulo',
    location: endereco(lugar),
    details: observacoes(item).join('\n'),
  });
  return url.href;
}

export function arquivoIcs(item, lugar) {
  const { inicio, fim, diaInteiro } = inicioEFim(item);
  const limpo = (texto) => texto.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  // O fuso do ES é sempre UTC-3, então dá para gravar em UTC sem tabela de fusos.
  const emUtc = (texto) => new Date(`${texto}:00-03:00`).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const data = (nome, texto) => (diaInteiro ? `${nome};VALUE=DATE:${compacta(texto)}` : `${nome}:${emUtc(texto)}`);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//agenda-es//mastro//PT', 'BEGIN:VEVENT',
    `UID:${item.id}@agenda-es`, `DTSTAMP:${emUtc(agoraNoEs())}`, data('DTSTART', inicio), data('DTEND', fim),
    `SUMMARY:${limpo(item.titulo)}`, `LOCATION:${limpo(endereco(lugar))}`, `DESCRIPTION:${limpo(observacoes(item).join('\n'))}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

export function textoParaCompartilhar(item, lugar) {
  return `${item.titulo}\n${quandoDoItem(item)}\n${lugar.nome}, ${lugar.cidade}\n${item.preco.texto}`;
}

export function linkComoChegar(lugar) {
  const destino = lugar.precisao === 'exata' ? `${lugar.lat},${lugar.lon}` : endereco(lugar);
  const url = new URL('https://www.google.com/maps/dir/');
  url.search = new URLSearchParams({ api: '1', destination: destino });
  return url.href;
}

// ---------------------------------------------------------------- nomes de grupos no mapa
const METROPOLE = new Set(['Vitória', 'Vila Velha', 'Cariacica', 'Serra', 'Viana']);

const bairroComCidade = (l) => (l.bairro === 'Centro' ? `Centro de ${l.cidade}` : l.bairro);

// O primeiro lugar da lista é o que tem mais programação e dá nome ao grupo:
// de longe pela cidade, mais perto pelo bairro, na rua pelo próprio lugar.
export function nomeDoGrupo(lugares, zoom) {
  const [principal] = lugares;
  const perto = zoom >= 10.4;
  if (lugares.length === 1) return perto ? principal.nome : principal.cidade;
  if (zoom >= 13.5) return `${principal.nome} e mais ${lugares.length - 1}`;
  if (perto) return bairroComCidade(principal);
  const cidades = [...new Set(lugares.map((l) => l.cidade))];
  if (cidades.length === 1) return cidades[0];
  if (cidades.every((c) => METROPOLE.has(c))) return 'Grande Vitória';
  if (cidades.some((c) => METROPOLE.has(c))) return 'Grande Vitória e região';
  return cidades.length === 2 ? cidades.join(' e ') : `${principal.cidade} e região`;
}

export function distanciaKm(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export function distanciaBonita(km) {
  if (km < 1) return `a ${Math.max(50, Math.round((km * 1000) / 50) * 50)} m`;
  return `a ${km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)} km`;
}
