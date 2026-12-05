// classes do diagrama (stubs)

class Usuario {
  constructor(d = {}) { Object.assign(this, d); }
  static async login(email, senha) {}
  static async criarSenha(email, senha) {}
  logout() {}
}

class Aluno extends Usuario {
  async matricular(ofertaId, tipo) {}
  async cancelar(matriculaId) {}
  async confirmar(curriculoId) {}
  async listarMatriculas() {}
}

class Professor extends Usuario {
  async listarOfertas() {}
  async listarAlunos(ofertaId) {}
}

class Secretaria extends Usuario {
  async gerarCurriculo(dados, id) {}
  async encerrarPeriodo(curriculoId) {}
}

class Registro {
  constructor(d = {}) { Object.assign(this, d); }
  async salvar() {}
  async excluir() {}
}

class Curso extends Registro {}

class Disciplina extends Registro {
  async vincular(cursos) {}
}

class Pessoa extends Registro {}

class Curriculo extends Registro {
  periodoAberto() {}
}

class Oferta extends Registro {
  temVaga() {}
}

class Matricula {
  constructor(d = {}) { Object.assign(this, d); }
  async cancelar() {}
}

class SistemaCobranca {
  async notificar(curriculoId) {}
}
