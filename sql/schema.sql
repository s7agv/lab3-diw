-- rodar uma vez no SQL Editor do Supabase

-- tabelas
create table cursos (
  id serial primary key,
  nome text not null,
  creditos int not null
);
create table usuarios (
  id serial primary key,
  auth_id uuid unique,
  nome text not null,
  email text not null unique,
  perfil text not null check (perfil in ('aluno', 'professor', 'secretaria')),
  curso_id int references cursos
);
create table disciplinas (
  id serial primary key,
  nome text not null,
  creditos int not null
);
create table curso_disciplina (
  curso_id int references cursos on delete cascade,
  disciplina_id int references disciplinas on delete cascade,
  primary key (curso_id, disciplina_id)
);
create table curriculos (
  id serial primary key,
  semestre text not null unique,
  inicio date not null,
  fim date not null,
  encerrado boolean not null default false
);
create table ofertas (
  id serial primary key,
  curriculo_id int not null references curriculos,
  disciplina_id int not null references disciplinas,
  professor_id int not null references usuarios,
  inscritos int not null default 0 check (inscritos <= 60),
  status text not null default 'aberta' check (status in ('aberta', 'ativa', 'cancelada')),
  unique (curriculo_id, disciplina_id)
);
create table matriculas (
  id serial primary key,
  aluno_id int not null references usuarios on delete cascade,
  oferta_id int not null references ofertas,
  tipo text not null check (tipo in ('obrigatoria', 'optativa')),
  unique (aluno_id, oferta_id)
);
create table cobrancas (
  aluno_id int references usuarios on delete cascade,
  curriculo_id int references curriculos,
  disciplinas text not null,
  atualizado timestamptz not null default now(),
  primary key (aluno_id, curriculo_id)
);

-- usuario logado
create function meu_id() returns int language sql stable security definer set search_path = public as
$$ select id from usuarios where auth_id = auth.uid() $$;
create function meu_perfil() returns text language sql stable security definer set search_path = public as
$$ select perfil from usuarios where auth_id = auth.uid() $$;
create function meu_aluno(a int) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from matriculas m join ofertas o on o.id = m.oferta_id where m.aluno_id = a and o.professor_id = meu_id()) $$;

create function periodo_aberto(c int) returns boolean language sql stable set search_path = public as
$$ select exists (select 1 from curriculos where id = c and not encerrado
   and (now() at time zone 'America/Sao_Paulo')::date between inicio and fim) $$;

-- liga login ao cadastro feito pela secretaria
create function vincular_usuario() returns trigger language plpgsql security definer set search_path = public as $$
begin
  update usuarios set auth_id = new.id where lower(email) = lower(new.email) and auth_id is null;
  if not found then raise exception 'E-mail não cadastrado'; end if;
  return new;
end $$;
create trigger novo_login after insert on auth.users for each row execute function vincular_usuario();

-- contador de vagas
create function contar_vagas() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    update ofertas set inscritos = inscritos + 1 where id = new.oferta_id;
  else
    update ofertas set inscritos = inscritos - 1 where id = old.oferta_id;
  end if;
  return null;
end $$;
create trigger vagas after insert or delete on matriculas for each row execute function contar_vagas();

-- sistema de cobranças (simulado)
create function notificar(a int, c int) returns void language sql security definer set search_path = public as $$
  insert into cobrancas (aluno_id, curriculo_id, disciplinas)
  select a, c, coalesce(string_agg(d.nome, ', ' order by d.nome), 'Nenhuma')
  from matriculas m
  join ofertas o on o.id = m.oferta_id
  join disciplinas d on d.id = o.disciplina_id
  where m.aluno_id = a and o.curriculo_id = c and o.status <> 'cancelada'
  on conflict (aluno_id, curriculo_id) do update set disciplinas = excluded.disciplinas, atualizado = now()
$$;

create function matricular(p_oferta int, p_tipo text) returns void language plpgsql security definer set search_path = public as $$
declare o ofertas; eu usuarios;
begin
  select * into eu from usuarios where auth_id = auth.uid() and perfil = 'aluno' for update;
  if not found then raise exception 'Apenas alunos'; end if;
  select * into o from ofertas where id = p_oferta for update; -- trava vaga
  if not found or not periodo_aberto(o.curriculo_id) then raise exception 'Fora do período de matrículas'; end if;
  if not exists (select 1 from curso_disciplina where curso_id = eu.curso_id and disciplina_id = o.disciplina_id) then
    raise exception 'Disciplina de outro curso';
  end if;
  if o.inscritos >= 60 then raise exception 'Disciplina lotada'; end if;
  if (select count(*) from matriculas m join ofertas x on x.id = m.oferta_id
      where m.aluno_id = eu.id and x.curriculo_id = o.curriculo_id and m.tipo = p_tipo)
     >= (case p_tipo when 'obrigatoria' then 4 else 2 end) then
    raise exception 'Limite atingido: 4 obrigatórias e 2 optativas';
  end if;
  insert into matriculas (aluno_id, oferta_id, tipo) values (eu.id, p_oferta, p_tipo);
end $$;

create function cancelar_matricula(p_id int) returns void language plpgsql security definer set search_path = public as $$
declare c int;
begin
  select o.curriculo_id into c from matriculas m join ofertas o on o.id = m.oferta_id
  where m.id = p_id and m.aluno_id = meu_id();
  if c is null or not periodo_aberto(c) then raise exception 'Cancelamento não permitido'; end if;
  delete from matriculas where id = p_id;
  if exists (select 1 from cobrancas where aluno_id = meu_id() and curriculo_id = c) then
    perform notificar(meu_id(), c); -- avisa mudança
  end if;
end $$;

create function confirmar_matricula(p_curriculo int) returns void language plpgsql security definer set search_path = public as $$
begin
  if meu_perfil() is distinct from 'aluno' or not periodo_aberto(p_curriculo) then
    raise exception 'Confirmação não permitida';
  end if;
  perform notificar(meu_id(), p_curriculo);
end $$;

create function encerrar_periodo(p_curriculo int) returns void language plpgsql security definer set search_path = public as $$
begin
  if meu_perfil() is distinct from 'secretaria' then raise exception 'Apenas secretaria'; end if;
  update curriculos set encerrado = true where id = p_curriculo and not encerrado
    and fim < (now() at time zone 'America/Sao_Paulo')::date;
  if not found then raise exception 'Período ainda não terminou ou já foi encerrado'; end if;
  update ofertas set status = case when inscritos >= 3 then 'ativa' else 'cancelada' end
    where curriculo_id = p_curriculo;
  -- cobra todos os inscritos, sem as canceladas
  perform notificar(a.aluno_id, p_curriculo) from (
    select distinct m.aluno_id from matriculas m join ofertas o on o.id = m.oferta_id
    where o.curriculo_id = p_curriculo) a;
end $$;

-- permissões
grant usage on schema public to authenticated;
grant select, insert, update, delete on cursos, usuarios, disciplinas, curso_disciplina, curriculos, ofertas to authenticated;
grant select on matriculas, cobrancas to authenticated;
grant usage on all sequences in schema public to authenticated;
revoke insert, update, delete on matriculas, cobrancas from anon, authenticated;
revoke execute on function notificar(int, int) from public, anon, authenticated;

-- RLS
alter table cursos enable row level security;
alter table usuarios enable row level security;
alter table disciplinas enable row level security;
alter table curso_disciplina enable row level security;
alter table curriculos enable row level security;
alter table ofertas enable row level security;
alter table matriculas enable row level security;
alter table cobrancas enable row level security;

create policy ler on cursos for select to authenticated using (true);
create policy ler on disciplinas for select to authenticated using (true);
create policy ler on curso_disciplina for select to authenticated using (true);
create policy ler on curriculos for select to authenticated using (true);
create policy ler on ofertas for select to authenticated using (true);
create policy ler on usuarios for select to authenticated
  using (auth_id = auth.uid() or perfil = 'professor' or meu_perfil() = 'secretaria' or meu_aluno(id));
create policy ler on matriculas for select to authenticated
  using (aluno_id = meu_id() or meu_perfil() = 'secretaria'
    or oferta_id in (select id from ofertas where professor_id = meu_id()));
create policy ler on cobrancas for select to authenticated
  using (aluno_id = meu_id() or meu_perfil() = 'secretaria');

create policy gerir on cursos for all to authenticated using (meu_perfil() = 'secretaria') with check (meu_perfil() = 'secretaria');
create policy gerir on usuarios for all to authenticated using (meu_perfil() = 'secretaria') with check (meu_perfil() = 'secretaria');
create policy gerir on disciplinas for all to authenticated using (meu_perfil() = 'secretaria') with check (meu_perfil() = 'secretaria');
create policy gerir on curso_disciplina for all to authenticated using (meu_perfil() = 'secretaria') with check (meu_perfil() = 'secretaria');
create policy gerir on curriculos for all to authenticated using (meu_perfil() = 'secretaria') with check (meu_perfil() = 'secretaria');
create policy gerir on ofertas for all to authenticated using (meu_perfil() = 'secretaria') with check (meu_perfil() = 'secretaria');
