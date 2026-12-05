const $ = id => document.getElementById(id);
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const HOME = { aluno: 'aluno.html', professor: 'professor.html', secretaria: 'curriculo.html' };
const LINKS = {
  aluno: [['aluno.html', 'Matrícula']],
  professor: [['professor.html', 'Minhas Disciplinas']],
  secretaria: [['curriculo.html', 'Currículo'], ['cursos.html', 'Cursos'], ['pessoas.html', 'Pessoas']]
};

// tema claro/escuro
const tema = t => {
  document.documentElement.dataset.tema = t;
  document.documentElement.dataset.bsTheme = t;
  localStorage.setItem('tema', t);
  if ($('btn-tema')) $('btn-tema').textContent = t == 'dark' ? 'Modo claro' : 'Modo escuro';
};
tema(localStorage.getItem('tema') || 'light');

// <html data-acesso="perfil"> restringe a página
const acesso = document.documentElement.dataset.acesso;
if (acesso) document.documentElement.hidden = true;

const sessao = async () => {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return null;
  const { data } = await db.from('usuarios').select().eq('auth_id', session.user.id).maybeSingle();
  return data;
};

const sair = async () => { await db.auth.signOut(); location.href = 'index.html'; };

// resolve com o usuário logado
const pronto = new Promise(resolve => addEventListener('DOMContentLoaded', async () => {
  const u = await sessao();
  if (acesso && u?.perfil != acesso) return location.replace(u ? HOME[u.perfil] : 'index.html');
  const atual = location.pathname.split('/').pop() || 'index.html';
  $('toc').innerHTML = '<p><strong>Matrículas</strong></p>' +
    (u ? LINKS[u.perfil].map(([h, t]) => `<a href="${h}"${h == atual ? ' class="ativo"' : ''}>${t}</a>`).join('') +
      '<span class="perfil" id="nome-usuario"></span>' : '') +
    '<button id="btn-tema" class="btn btn-sm btn-outline-light"></button>' +
    (u ? '<button id="btn-sair" class="btn btn-sm btn-outline-light">Sair</button>' : '');
  $('btn-tema').onclick = () => tema(document.documentElement.dataset.tema == 'dark' ? 'light' : 'dark');
  if (u) {
    $('nome-usuario').textContent = u.nome;
    $('btn-sair').onclick = sair;
  }
  tema(document.documentElement.dataset.tema);
  document.documentElement.hidden = false;
  resolve(u);
}));

addEventListener('unhandledrejection', e => alert('Erro: ' + e.reason.message));
