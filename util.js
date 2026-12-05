// lança erro do supabase
const ok = ({ data, error }) => { if (error) throw error; return data; };
// evita HTML injetado
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const opts = (lista, txt) => lista.map(x => `<option value="${x.id}">${esc(txt(x))}</option>`).join('');
const vazio = n => `<tr><td colspan="${n}">Nada cadastrado.</td></tr>`;
const dataBR = d => d.split('-').reverse().join('/');
const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
