// classes do diagrama

class Usuario {
  constructor(d = {}) { Object.assign(this, d); }
  static async login(email, senha) { ok(await db.auth.signInWithPassword({ email, password: senha })); }
  static async criarSenha(email, senha) { ok(await db.auth.signUp({ email, password: senha })); }
  logout() { return sair(); }
}

class Aluno extends Usuario {
  async matricular(ofertaId, tipo) { ok(await db.rpc('matricular', { p_oferta: ofertaId, p_tipo: tipo })); }
  async cancelar(matriculaId) { await new Matricula({ id: matriculaId }).cancelar(); }
  async confirmar(curriculoId) { await new SistemaCobranca().notificar(curriculoId); }
  async listarMatriculas() {
    return ok(await db.from('matriculas').select('*, ofertas(*, disciplinas(*))').eq('aluno_id', this.id));
  }
}

class Professor extends Usuario {
  async listarOfertas() {
    return ok(await db.from('ofertas').select('*, disciplinas(nome), curriculos(semestre)').eq('professor_id', this.id).order('id'));
  }
  async listarAlunos(ofertaId) {
    return ok(await db.from('matriculas').select('tipo, usuarios(nome, email)').eq('oferta_id', ofertaId));
  }
}

class Secretaria extends Usuario {
  async gerarCurriculo(dados, id) { await new Curriculo({ ...dados, id }).salvar(); }
  async encerrarPeriodo(curriculoId) { ok(await db.rpc('encerrar_periodo', { p_curriculo: curriculoId })); }
}

// base com salvar/excluir
class Registro {
  constructor(d = {}) { Object.assign(this, d); }
  async salvar() {
    const { id, ...d } = this, t = db.from(this.constructor.tabela);
    return ok(await (id ? t.update(d).eq('id', id) : t.insert(d)).select().single());
  }
  async excluir() { ok(await db.from(this.constructor.tabela).delete().eq('id', this.id)); }
}

class Curso extends Registro { static tabela = 'cursos'; }

class Disciplina extends Registro {
  static tabela = 'disciplinas';
  async vincular(cursos) {
    ok(await db.from('curso_disciplina').delete().eq('disciplina_id', this.id));
    if (cursos.length) ok(await db.from('curso_disciplina').insert(cursos.map(c => ({ curso_id: c, disciplina_id: this.id }))));
  }
}

class Pessoa extends Registro { static tabela = 'usuarios'; }

class Curriculo extends Registro {
  static tabela = 'curriculos';
  periodoAberto() { return !this.encerrado && this.inicio <= hoje() && hoje() <= this.fim; }
}

class Oferta extends Registro {
  static tabela = 'ofertas';
  temVaga() { return this.inscritos < 60; }
}

class Matricula {
  constructor(d = {}) { Object.assign(this, d); }
  async cancelar() { ok(await db.rpc('cancelar_matricula', { p_id: this.id })); }
}

class SistemaCobranca {
  async notificar(curriculoId) { ok(await db.rpc('confirmar_matricula', { p_curriculo: curriculoId })); }
}
