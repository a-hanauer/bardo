/* A conta com login da Apple ou do Google: opcional, só no app nativo, e só em Ajustes. Aqui ficam a tela e a conversa com o iPhone;
   o que ela guarda e como se junta ao que já existe está em grupo.js (Grupos.signIn, adopt e publish). */
const Conta = (() => {
  // O cliente iOS do Google, criado no Firebase ao registrar o app (CLIENT_ID, em GoogleService-Info.plist). É público. Vazio: o botão do Google não aparece
  const GOOGLE = '306130311940-2p973ol4r2h44847f1883so8a830kgfc.apps.googleusercontent.com';
  const KINDS = { apple: ['Apple', 'apple.com'], google: ['Google', 'google.com'] };
  // As marcas seguem as regras de cada uma: a da Apple numa cor só, a do Google com as quatro, as duas sobre branco
  const MARK = {
    apple: '<path d="M12.152 6.896c-.948 0-2.415-1.078-3.960-1.040-2.040.027-3.910 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.090 1.013 1.454 2.208 3.090 3.792 3.039 1.520-.065 2.090-.987 3.935-.987 1.831 0 2.350.987 3.960.948 1.637-.026 2.676-1.480 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.220-4.857-.026-3.040 2.480-4.494 2.597-4.559-1.429-2.090-3.623-2.324-4.390-2.376-2-.156-3.675 1.090-4.610 1.090zM15.530 3.830c.843-1.012 1.400-2.427 1.245-3.830-1.207.052-2.662.805-3.532 1.818-.780.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" fill="#000"/>',
    google: '<path fill="#4285F4" d="M23.490 12.270c0-.790-.070-1.540-.190-2.270H12v4.510h6.470c-.290 1.480-1.140 2.730-2.400 3.580v3h3.860c2.260-2.090 3.560-5.170 3.560-8.820z"/><path fill="#34A853" d="M12 24c3.240 0 5.950-1.080 7.930-2.910l-3.860-3c-1.080.720-2.450 1.160-4.070 1.160-3.130 0-5.780-2.110-6.730-4.960H1.290v3.090C3.260 21.300 7.310 24 12 24z"/><path fill="#FBBC05" d="M5.270 14.290c-.250-.720-.380-1.490-.380-2.290s.140-1.570.380-2.290V6.620H1.290C.470 8.240 0 10.060 0 12s.470 3.760 1.290 5.380l3.980-3.090z"/><path fill="#EA4335" d="M12 4.750c1.770 0 3.350.610 4.600 1.800l3.420-3.420C17.950 1.190 15.240 0 12 0 7.310 0 3.260 2.700 1.290 6.620l3.980 3.090c.950-2.850 3.600-4.960 6.730-4.960z"/>'
  };
  const mark = k => `<svg class="mark-id" viewBox="0 0 24 24" aria-hidden="true">${MARK[k]}</svg>`;
  const kinds = () => ['apple', ...(GOOGLE ? ['google'] : [])];
  let busy = '', said = '';

  // Pede a credencial ao iPhone. Volta o corpo que o Firebase espera e, no caso da Apple, o código que permite revogar o acesso
  async function credential(kind) {
    const got = await Nativo.enter(kind, GOOGLE), enc = encodeURIComponent;
    return { body: `id_token=${enc(got.token)}&providerId=${KINDS[kind][1]}${got.nonce ? `&nonce=${enc(got.nonce)}` : ''}`, code: got.code || '', mail: kind === 'google' ? mailOf(got.token) : '' };
  }
  const mailOf = t => { try { return String(JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).email || ''); } catch (e) { return ''; } };
  function why(e) {
    if (e.code === 'cancel') return ''; // a pessoa fechou a janela
    if (/OPERATION_NOT_ALLOWED|CONFIGURATION_NOT_FOUND/.test(e.info)) return tr`Este login ainda não está disponível.`;
    if (/OTHER_PROVIDER/.test(e.info)) return tr`Você já tem uma conta com este e-mail. Entre pelo outro botão.`;
    if (/OTHER_ACCOUNT/.test(e.info)) return tr`Essa é outra conta. Para apagar, entre com a mesma que está em uso aqui.`;
    return e.status || e.code === 'failed' ? tr`Não deu certo. Tente de novo.` : tr`Sem internet agora.`;
  }
  async function work(what, f) { busy = what; said = ''; open(); try { said = await f() || ''; } catch (e) { said = why(e); } busy = ''; if (($('.page', layer) || { dataset: {} }).dataset.key === 'Conta') open(); }

  // A linha em Ajustes, logo abaixo do perfil. Fora do app nativo, não existe
  function row() {
    if (!Nativo.on || !opening) return '';
    const a = Grupos.account, note = !a ? tr`Fazer login` : a.out ? tr`Entrar de novo` : a.rival ? tr`Escolher perfil` : KINDS[a.kind][0];
    return `<button class="line" data-to="conta">${icon('key').replace('"ic"', '"ic lead"')}<span>${tr`Conta`}</span><em>${note}</em>${icon('go')}</button>`;
  }
  const doors = () => kinds().map(k => `<button class="wide door" data-enter="${k}" ${busy ? 'disabled' : ''}>${mark(k)}<span>${busy === k ? tr`Um instante…` : tr`Continuar com ${k === 'apple' ? tr`a Apple` : tr`o Google`}`}</span></button>`).join('');
  function open() {
    const a = Grupos.account, L = Grupos.all.local, inside = a && !a.out, status = said ? `<p role="status">${said}</p>` : '';
    const face = (p, v, note) => `<button class="line match" data-face="${v}">${banner({ id: '', ...p })}<span>${esc(p.name)}<small>${note}</small></span>${icon('go')}</button>`;
    screen({ title: tr`Conta`, key: 'Conta', upright: true, tint: TINT.paper, back: () => { said = ''; settings(); },
      body: !inside ? `${a ? `<p>${tr`A sua sessão terminou. Nada se perdeu neste aparelho: entre de novo para continuar sincronizando.`}</p>` : `<p>${tr`Com uma conta, o seu perfil, os seus comandantes, os grupos e todas as partidas aparecem em qualquer aparelho em que você entrar.`}</p><p>${tr`É opcional. Sem conta, tudo continua funcionando.`}</p>`}${status}`
        : a.rival && L.links.self && Grupos.self ? `<p>${tr`O perfil deste aparelho é diferente do que está na sua conta. Qual fica?`}</p><div class="group">${face(Grupos.self, 'here', tr`Deste aparelho`)}${face(L.links.self, 'there', tr`Da sua conta`)}</div><p>${tr`Os comandantes dos dois são somados.`}</p>${status}`
        : `<div class="group"><div class="line">${mark(a.kind).replace('mark-id', 'mark-id pale')}<span>${a.kind === 'apple' ? tr`Conta da Apple` : tr`Conta do Google`}${a.mail ? `<small>${esc(a.mail)}</small>` : ''}</span></div></div>
          <p class="turnLine" role="status">${said || (busy === 'out' || busy === 'erase' ? tr`Um instante…` : syncNote(L))}</p>
          <div class="group">${linkRow(`data-act="sync" ${busy || L.status === 'busy' ? 'disabled' : ''}`, tr`Sincronizar agora`)}${linkRow(`data-act="out" ${busy ? 'disabled' : ''} data-sure="${tr`Sair da conta?`}" data-why="${tr`Tudo continua neste aparelho, mas deixa de ir para os outros. Dá para entrar de novo quando quiser.`}" data-yes="${tr`Sair da conta`}" data-calm="1"`, tr`Sair da conta`)}</div>
          <div class="group">${linkRow(`data-act="erase" ${busy ? 'disabled' : ''} data-sure="${tr`Apagar a conta?`}" data-why="${tr`O que está na sua conta sai da internet, e os seus outros aparelhos param de sincronizar. O que está neste aparelho e nos grupos continua. Não dá para desfazer.`}" data-yes="${tr`Apagar`}"`, tr`Apagar a conta`)}</div>
          <p>${tr`Por segurança, apagar pede que você entre mais uma vez.`}</p>`,
      foot: inside ? '' : doors() }, b => {
      const d = b.dataset;
      if (d.enter) return work(d.enter, async () => { const c = await credential(d.enter); await Grupos.signIn(d.enter, c.body, c.mail); });
      if (d.face) return work('face', () => Grupos.choose(d.face === 'there').then(() => ''));
      if (d.act === 'sync') { said = ''; Grupos.each(g => g.run()); return L.run(); }
      if (d.act === 'out') return work('out', () => Grupos.signOut());
      if (d.act === 'erase') return work('erase', async () => { const c = await credential(a.kind); return await Grupos.eraseAccount(c.body, c.code) ? tr`Conta apagada.` : tr`Conta apagada. Falta só tirar o app da lista da Apple: no iPhone, abra Ajustes, toque no seu nome e em Iniciar sessão com a Apple.`; });
    });
  }
  return { open, row };
})();
