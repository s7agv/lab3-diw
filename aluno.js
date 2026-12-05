let aluno, atual;

const carregar = async () => {
  const cs = ok(await db.from('curriculos').select().order('id', { ascending: false })).map(c => new Curriculo(c));
  atual = cs.find(c => c.periodoAberto()) || cs[0];
  if (!atual) return $('periodo').textContent = 'Nenhum semestre cadastrado.';
  const aberto = atual.periodoAberto();
  $('periodo').textContent = `Semestre ${atual.semestre}: ${dataBR(atual.inicio)} a ${dataBR(atual.fim)} (${aberto ? 'aberto' : 'fechado'})`;

  const [ofertas, todas, doCurso, cobs] = await Promise.all([
    db.from('ofertas').select('*, disciplinas(*), usuarios(nome)').eq('curriculo_id', atual.id).order('id'),
    aluno.listarMatriculas(),
    db.from('curso_disciplina').select().eq('curso_id', aluno.curso_id),
    db.from('cobrancas').select().eq('curriculo_id', atual.id)
  ]);
  const minhas = todas.filter(m => m.ofertas.curriculo_id == atual.id);
  const ids = ok(doCurso).map(x => x.disciplina_id);

  $('tb-ofertas').innerHTML = ok(ofertas).filter(o => ids.includes(o.disciplina_id)).map(d => {
    const o = new Oferta(d);
    const ja = minhas.some(m => m.oferta_id == o.id);
    const acoes = ja ? 'Inscrito' : !aberto ? '-' : !o.temVaga() ? 'Lotada' :
      `<button class="btn btn-sm btn-primary" onclick="matricular(${o.id}, 'obrigatoria')">Obrigatória</button>
       <button class="btn btn-sm btn-outline-primary" onclick="matricular(${o.id}, 'optativa')">Optativa</button>`;
    return `<tr><td>${esc(o.disciplinas.nome)}</td><td>${o.disciplinas.creditos}</td><td>${esc(o.usuarios?.nome)}</td>
      <td>${o.inscritos}/60</td><td>${acoes}</td></tr>`;
  }).join('') || vazio(5);

  $('tb-matriculas').innerHTML = minhas.map(m => `<tr><td>${esc(m.ofertas.disciplinas.nome)}</td>
    <td>${m.tipo == 'obrigatoria' ? 'Obrigatória' : 'Optativa'}</td><td>${m.ofertas.status}</td>
    <td>${aberto ? `<button class="btn btn-sm btn-danger" onclick="cancelar(${m.id})">Cancelar</button>` : '-'}</td></tr>`).join('') || vazio(4);

  $('btn-confirmar').disabled = !aberto;
  const cob = ok(cobs)[0];
  $('cobranca').textContent = cob ? `Cobrança notificada: ${cob.disciplinas}` : 'Cobrança ainda não notificada.';
};

const matricular = async (id, tipo) => { await aluno.matricular(id, tipo); carregar(); };
const cancelar = async id => {
  if (!confirm('Cancelar matrícula?')) return;
  await aluno.cancelar(id);
  carregar();
};

$('btn-confirmar').onclick = async () => { await aluno.confirmar(atual.id); carregar(); };

pronto.then(u => { aluno = new Aluno(u); carregar(); });
