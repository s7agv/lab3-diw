# 🏷️ Sistema de Matrículas

Protótipo de matrículas universitárias (LAB03 - DIW, PUC Minas).

## 🚧 Status do Projeto

![status](https://img.shields.io/badge/status-prot%C3%B3tipo-blue)

## 📚 Índice

- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Histórias de Usuário](#-histórias-de-usuário)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Instalação e Execução](#-instalação-e-execução)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Testes](#-testes)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autor](#-autor)
- [Licença](#-licença)

## 🔗 Links Úteis

- Demo (após ativar o GitHub Pages): https://s7agv.github.io/lab3-diw/
- Repositório: https://github.com/s7agv/lab3-diw

## 📝 Sobre o Projeto

A secretaria gera o currículo de cada semestre e mantém cursos, disciplinas, professores e alunos.
Alunos se matriculam durante o período, professores consultam as turmas e o sistema de cobranças é notificado.

## 👤 Histórias de Usuário

| ID | História | Critérios de aceitação |
| --- | --- | --- |
| US01 | Como usuário, quero entrar com e-mail e senha para acessar minha área. | Cada perfil vê apenas suas páginas. |
| US02 | Como secretaria, quero manter cursos e disciplinas. | Criar, editar e excluir. |
| US03 | Como secretaria, quero manter alunos e professores. | Só e-mails cadastrados criam senha. |
| US04 | Como secretaria, quero gerar o currículo do semestre. | Definir período, disciplinas e professores. |
| US05 | Como aluno, quero me matricular em disciplinas. | Máximo de 4 obrigatórias e 2 optativas, só no período, até 60 alunos. |
| US06 | Como aluno, quero cancelar uma matrícula. | Só no período. |
| US07 | Como aluno, quero confirmar a matrícula para ser cobrado. | Sistema de cobranças recebe as disciplinas. |
| US08 | Como secretaria, quero encerrar o período. | Menos de 3 inscritos cancela; 3 ou mais ativa. |
| US09 | Como professor, quero ver os alunos de cada disciplina. | Apenas minhas disciplinas. |

## ✨ Funcionalidades Principais

- Login e criação de senha (Supabase Auth)
- Cadastro de cursos, disciplinas, alunos e professores
- Currículo, período e ofertas por semestre
- Matrícula e cancelamento com limite de vagas
- Lista de alunos por disciplina
- Cobrança simulada e encerramento do período
- Tema claro/escuro

## 🛠 Tecnologias Utilizadas

- HTML5, CSS3, JavaScript
- Bootstrap 5.3.0-alpha1
- Supabase (PostgreSQL + Auth) com supabase-js 2

## 🏗 Arquitetura

Páginas HTML → scripts por página → classes (`models.js`) → supabase-js → Supabase.
Regras de matrícula ficam em funções SQL; o acesso é controlado por Row Level Security.

### Diagrama de Classes

```mermaid
classDiagram
  class Usuario {
    +id
    +nome
    +email
    +perfil
    +login(email, senha)$
    +criarSenha(email, senha)$
    +logout()
  }
  class Aluno {
    +curso_id
    +matricular(ofertaId, tipo)
    +cancelar(matriculaId)
    +confirmar(curriculoId)
    +listarMatriculas()
  }
  class Professor {
    +listarOfertas()
    +listarAlunos(ofertaId)
  }
  class Secretaria {
    +gerarCurriculo(dados, id)
    +encerrarPeriodo(curriculoId)
  }
  class Registro {
    +id
    +salvar()
    +excluir()
  }
  class Curso {
    +nome
    +creditos
  }
  class Disciplina {
    +nome
    +creditos
    +vincular(cursos)
  }
  class Pessoa {
    +nome
    +email
    +perfil
    +curso_id
  }
  class Curriculo {
    +semestre
    +inicio
    +fim
    +encerrado
    +periodoAberto()
  }
  class Oferta {
    +curriculo_id
    +disciplina_id
    +professor_id
    +inscritos
    +status
    +temVaga()
  }
  class Matricula {
    +id
    +aluno_id
    +oferta_id
    +tipo
    +cancelar()
  }
  class SistemaCobranca {
    +notificar(curriculoId)
  }

  Usuario <|-- Aluno
  Usuario <|-- Professor
  Usuario <|-- Secretaria
  Registro <|-- Curso
  Registro <|-- Disciplina
  Registro <|-- Pessoa
  Registro <|-- Curriculo
  Registro <|-- Oferta
  Curso "*" -- "*" Disciplina
  Curso "1" -- "*" Aluno
  Curriculo "1" *-- "*" Oferta
  Disciplina "1" -- "*" Oferta
  Professor "1" -- "*" Oferta
  Aluno "1" -- "*" Matricula
  Oferta "1" -- "0..60" Matricula
  Secretaria ..> Curriculo : gera
  Aluno ..> SistemaCobranca : confirma
```

`Pessoa` é o cadastro (tabela `usuarios`) feito pela secretaria antes do primeiro acesso.
`SistemaCobranca` é simulado pela tabela `cobrancas`.

## 🔧 Instalação e Execução

1. Crie um projeto no [Supabase](https://supabase.com).
2. Em Authentication, no provedor Email, desative **Confirm email** (as contas de teste usam e-mails fictícios).
3. No SQL Editor, rode `sql/schema.sql` e depois `sql/seed.sql`.
4. Copie a Project URL e a chave publishable (ou anon) para `config.js`.
5. Abra `index.html` com o Live Server.
6. Use **Primeiro acesso** para criar a senha de cada conta de teste:

| Perfil | E-mail |
| --- | --- |
| Secretaria | secretaria@teste.com |
| Professor | professor@teste.com |
| Aluno | aluno@teste.com |

## 🚀 Deploy

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.

## 📂 Estrutura de Pastas

```
.
├── *.html          páginas
├── *.js            scripts por página, auth, util e models
├── config.js       URL e chave do Supabase
├── style.css       estilos
├── sql/            schema e dados de teste
└── docs/           diagrama de classes
```

## 🧪 Testes

Roteiro manual com os dados do `seed.sql`:

- Redes está lotada (60/60).
- Algoritmos tem 2 inscritos: com a matrícula de Ana fica ativa no encerramento.
- A 5ª obrigatória e a 3ª optativa são recusadas.
- Para encerrar, a secretaria edita o início e o fim do período para datas passadas.

## 🔗 Documentações utilizadas

- [Bootstrap 5](https://getbootstrap.com/docs/5.3/getting-started/introduction/)
- [Supabase](https://supabase.com/docs)
- [supabase-js](https://supabase.com/docs/reference/javascript/introduction)
- [Supabase Auth](https://supabase.com/docs/guides/auth)

## 👥 Autor

| Nome | GitHub | LinkedIn | E-mail |
| --- | --- | --- | --- |
| Gustavo Ramos Starling | [s7agv](https://github.com/s7agv/) | [gustavostarling](https://www.linkedin.com/in/gustavostarling/) | gustavoramos.starling@gmail.com |

## 📄 Licença

Projeto acadêmico, uso educacional.
