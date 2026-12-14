// Calendário de um mês para escolher um dia. Embaixo de cada dia, quantos programas ele tem.
import { diaDaSemana, somarDias, nomeDoMesComAno, tituloDoDia } from './agenda.js';
import { icone } from './icones.js';

const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const primeiroDia = (dia) => `${dia.slice(0, 7)}-01`;

function andarMeses(dia, n) {
  const [ano, mes] = dia.split('-').map(Number);
  const total = ano * 12 + mes - 1 + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}-01`;
}

// contar(de, ate) devolve um Map de dia para quantidade; ultimoDia é até onde a agenda vai.
export function criarCalendario(elemento, { contar, ultimoDia, aoEscolher }) {
  let mes = null;
  let escolhido = null;
  let hoje = null;

  function desenhar() {
    const fim = somarDias(andarMeses(mes, 1), -1);
    const quantos = contar(mes < hoje ? hoje : mes, fim);
    const dias = [];
    for (let dia = mes; dia <= fim; dia = somarDias(dia, 1)) {
      const n = quantos.get(dia) || 0;
      const { forte, resto } = tituloDoDia(dia, hoje);
      const nome = `${forte}, ${resto}: ${n ? `${n} na programação` : 'nada marcado'}`;
      const classes = ['mes__dia', dia === hoje && 'mes__dia--hoje', dia === escolhido && 'mes__dia--escolhido'].filter(Boolean).join(' ');
      dias.push(`<button type="button" class="${classes}" data-dia="${dia}" aria-label="${nome}" ${dia === escolhido ? 'aria-current="date"' : ''} ${n ? '' : 'disabled'}
        ${dia === mes ? `style="grid-column-start:${diaDaSemana(dia) + 1}"` : ''}><strong>${Number(dia.slice(8))}</strong><span>${n || ''}</span></button>`);
    }
    elemento.innerHTML = `
      <div class="mes__topo">
        <button type="button" data-mes="-1" aria-label="Mês anterior" ${mes <= primeiroDia(hoje) ? 'disabled' : ''}>${icone('anterior')}</button>
        <p>${nomeDoMesComAno(mes)}</p>
        <button type="button" data-mes="1" aria-label="Próximo mês" ${mes >= primeiroDia(ultimoDia) ? 'disabled' : ''}>${icone('proximo')}</button>
      </div>
      <div class="mes">
        ${SEMANA.map((nome) => `<span class="mes__semana" aria-hidden="true">${nome}</span>`).join('')}
        ${dias.join('')}
      </div>
      <p class="mes__legenda">Embaixo de cada dia, quantos programas ele tem.</p>`;
  }

  elemento.addEventListener('click', (e) => {
    const botao = e.target.closest('button');
    if (!botao) return;
    if (botao.dataset.dia) {
      aoEscolher(botao.dataset.dia);
      return;
    }
    mes = andarMeses(mes, Number(botao.dataset.mes));
    desenhar();
    const mesmo = elemento.querySelector(`[data-mes="${botao.dataset.mes}"]`);
    (mesmo.disabled ? elemento.querySelector('[data-mes]:not(:disabled)') : mesmo)?.focus();
  });

  return {
    // Redesenha com a contagem de agora; abre no mês do dia escolhido.
    mostrar(diaEscolhido, diaDeHoje) {
      hoje = diaDeHoje;
      if (!mes || diaEscolhido !== escolhido) mes = primeiroDia(diaEscolhido || hoje);
      escolhido = diaEscolhido;
      desenhar();
    },
  };
}
