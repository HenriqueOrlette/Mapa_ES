// Os textos dos eventos vêm de sites de fora: tudo passa por aqui antes de virar HTML.
const TROCAS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (texto) => String(texto ?? '').replace(/[&<>"']/g, (c) => TROCAS[c]);

export const linkSeguro = (url) => (/^https?:\/\//i.test(url || '') ? url : '#');
