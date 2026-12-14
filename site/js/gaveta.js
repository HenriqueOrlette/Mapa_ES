// No celular o painel é uma gaveta com três alturas: baixa (só filtros), meia e cheia.
export function criarGaveta(painel, puxador, aoMudar) {
  const celular = window.matchMedia('(max-width: 859px)');
  const ORDEM = ['baixa', 'meia', 'cheia'];
  let posicao = 'baixa';

  const alturas = () => {
    const total = window.innerHeight;
    return { baixa: Math.min(262, total * 0.44), meia: total * 0.58, cheia: total - 72 };
  };

  function ir(nova, { avisar = true } = {}) {
    posicao = nova;
    document.documentElement.dataset.gaveta = nova;
    if (celular.matches) painel.style.height = `${alturas()[nova]}px`;
    else painel.style.removeProperty('height');
    document.documentElement.style.setProperty('--gaveta', `${celular.matches ? alturas()[nova] : 0}px`); // recado e créditos ficam logo acima
    puxador.setAttribute('aria-expanded', String(nova !== 'baixa'));
    puxador.setAttribute('aria-label', nova === 'cheia' ? 'Baixar a lista e ver o mapa' : 'Levantar a lista');
    if (avisar) aoMudar();
  }

  // Arrastar pelo puxador; um toque simples sobe um degrau (ou volta para baixo).
  let arrasto = null;
  puxador.addEventListener('pointerdown', (e) => {
    if (!celular.matches) return;
    arrasto = { y: e.clientY, altura: painel.offsetHeight, andou: false };
    puxador.setPointerCapture(e.pointerId);
    painel.classList.add('arrastando');
  });
  puxador.addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    const dy = arrasto.y - e.clientY;
    if (Math.abs(dy) > 6) arrasto.andou = true;
    const { baixa, cheia } = alturas();
    painel.style.height = `${Math.min(cheia, Math.max(baixa * 0.8, arrasto.altura + dy))}px`;
  });
  const soltar = () => {
    if (!arrasto) return;
    painel.classList.remove('arrastando');
    const { andou, altura: antes } = arrasto;
    arrasto = null;
    if (!andou) return;
    const medidas = alturas();
    const agora = painel.offsetHeight;
    const sentido = Math.sign(agora - antes);
    const perto = ORDEM.reduce((a, b) => (Math.abs(medidas[b] - agora) < Math.abs(medidas[a] - agora) ? b : a));
    const indice = ORDEM.indexOf(posicao);
    // Um puxão curto, mas decidido, já muda de degrau.
    const alvo = perto === posicao && Math.abs(agora - antes) > 40 ? ORDEM[Math.min(2, Math.max(0, indice + sentido))] : perto;
    ir(alvo);
    ignorarClique = true;
    setTimeout(() => { ignorarClique = false; }, 60);
  };
  let ignorarClique = false;
  puxador.addEventListener('pointerup', soltar);
  puxador.addEventListener('pointercancel', soltar);
  puxador.addEventListener('click', () => {
    if (ignorarClique || !celular.matches) return;
    ir({ baixa: 'meia', meia: 'cheia', cheia: 'baixa' }[posicao]);
  });

  const refazer = () => ir(posicao);
  celular.addEventListener('change', refazer);
  window.addEventListener('resize', () => ir(posicao, { avisar: false }));
  ir('baixa', { avisar: false });

  return {
    ir,
    noCelular: () => celular.matches,
    // Quanto do mapa a gaveta cobre embaixo (na posição cheia, conta como meia).
    coberto: () => (celular.matches ? alturas()[posicao === 'cheia' ? 'meia' : posicao] : 0),
    get posicao() { return posicao; },
  };
}
