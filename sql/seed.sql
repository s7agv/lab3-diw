-- dados de teste
insert into cursos (nome, creditos) values ('Engenharia de Software', 200);

insert into disciplinas (nome, creditos) values
  ('Algoritmos', 4), ('Banco de Dados', 4), ('DIW', 4), ('Cálculo', 4),
  ('Redes', 4), ('Ética', 2), ('Libras', 2);
insert into curso_disciplina select 1, id from disciplinas;

insert into usuarios (nome, email, perfil, curso_id) values
  ('Secretaria', 'secretaria@teste.com', 'secretaria', null),
  ('Paulo Professor', 'professor@teste.com', 'professor', null),
  ('Ana Aluna', 'aluno@teste.com', 'aluno', 1);

insert into curriculos (semestre, inicio, fim) values ('2027/1', current_date - 1, current_date + 7);
insert into ofertas (curriculo_id, disciplina_id, professor_id)
  select 1, d.id, u.id from disciplinas d, usuarios u where u.email = 'professor@teste.com' order by d.id;

-- 60 alunos
insert into usuarios (nome, email, perfil, curso_id)
  select 'Aluno ' || n, 'ficticio' || n || '@teste.com', 'aluno', 1 from generate_series(1, 60) n;

insert into matriculas (aluno_id, oferta_id, tipo)
  select u.id, o.id, 'obrigatoria' from usuarios u, ofertas o
  where u.email like 'ficticio%' and o.disciplina_id = 5;
insert into matriculas (aluno_id, oferta_id, tipo)
  select u.id, o.id, 'obrigatoria' from usuarios u, ofertas o
  where u.email in ('ficticio1@teste.com', 'ficticio2@teste.com') and o.disciplina_id = 1;
