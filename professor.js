const sel = $('sel-oferta');
let prof;

const listar = async () => {
  const as = sel.value ? await prof.listarAlunos(sel.value) : [];
  $('tb-alunos').innerHTML = as.map(m => `<tr><td>${esc(m.usuarios.nome)}</td><td>${esc(m.usuarios.email)}</td>
    <td>${m.tipo == 'obrigatoria' ? 'Obrigatória' : 'Optativa'}</td></tr>`).join('') || '<tr><td colspan="3">Nenhum aluno.</td></tr>';
};

sel.onchange = listar;

pronto.then(async u => {
  prof = new Professor(u);
  sel.innerHTML = opts(await prof.listarOfertas(), o => `${o.disciplinas.nome} - ${o.curriculos.semestre} (${o.status})`);
  listar();
});
