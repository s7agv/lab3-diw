const f = $('form-login');
let criar = false;

const aba = c => {
  criar = c;
  $('t-entrar').classList.toggle('active', !c);
  $('t-criar').classList.toggle('active', c);
  $('titulo').textContent = c ? 'Criar senha:' : 'Entrar:';
  $('btn-enviar').textContent = c ? 'Criar senha' : 'Entrar';
};
$('t-entrar').onclick = () => aba(false);
$('t-criar').onclick = () => aba(true);

pronto.then(u => { if (u) location.replace(HOME[u.perfil]); });

f.addEventListener('submit', async e => {
  e.preventDefault();
  await (criar ? Usuario.criarSenha : Usuario.login)(f.email.value, f.senha.value);
  const u = await sessao();
  if (!u) return alert('Conta sem cadastro. Verifique a confirmação de e-mail no Supabase.');
  location.href = HOME[u.perfil];
});
