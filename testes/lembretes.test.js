const t = require('node:test'), a = require('node:assert/strict'), fs = require('node:fs'), { calcular, texto, chaveTel } = require('../public/lembretes.js');
const hoje = '2026-12-27', r = (id, dataExata, mais) => ({ id, dataExata, clienteNome: 'Ana Reis', clienteTelemovel: '910 000 001', servicoNome: 'Manicure', status: 'ativo', dataRegisto: dataExata, ...mais });
const v = (l, o) => calcular(l, { hoje, ...o }).voltar.length, p = (l, o) => calcular(l, { hoje, ...o }).avaliar.length;
t('convite só para quem aceitou, há 60 dias ou mais e sem nova marcação', () => {
  a.equal(v([r('1', '2026-10-28', { aceitaConvites: true })]), 1); a.equal(v([r('1', '2026-10-29', { aceitaConvites: true })]), 0);
  a.equal(v([r('1', '2026-09-01')]), 0); a.equal(v([r('1', '2026-09-01', { aceitaConvites: false })]), 0);
  a.equal(v([r('1', '2026-09-01', { aceitaConvites: true }), r('2', '2027-01-05')]), 0); a.equal(v([r('1', '2026-09-01', { aceitaConvites: true }), r('2', hoje)]), 0);
});
t('vale a última resposta, e as marcações sem pergunta não mudam nada', () => {
  a.equal(v([r('1', '2026-08-01', { aceitaConvites: true }), r('2', '2026-09-01', { aceitaConvites: false })]), 0);
  a.equal(v([r('2', '2026-09-01'), r('1', '2026-08-01', { aceitaConvites: true })]), 1);
});
t('um convite por ausência e respeita quem não quer', () => {
  const l = [r('1', '2026-09-01', { aceitaConvites: true })];
  a.equal(v(l, { contactos: { 351910000001: { convite: '2026-11-02' } } }), 0); a.equal(v(l, { contactos: { 351910000001: { convite: '2026-05-02' } } }), 1); a.equal(v(l, { contactos: { 351910000001: { nao: true } } }), 0);
});
t('avaliação nos 3 dias a seguir, sem faltas nem pedidos repetidos', () => {
  a.equal(p([r('1', '2026-12-26')]), 1); a.equal(p([r('1', '2026-12-23')]), 0); a.equal(p([r('1', hoje)]), 0); a.equal(p([r('1', '2026-12-26', { status: 'noshow' })]), 0);
  a.equal(p([r('0', '2026-10-01', { avaliacaoPedida: true }), r('1', '2026-12-26')]), 0); a.equal(p([r('0', '2026-03-01', { avaliacaoPedida: true }), r('1', '2026-12-26')]), 1);
  a.equal(p([r('1', '2026-12-26')], { feitas: { 1: {} } }), 0); a.equal(p([r('1', '2026-12-26')], { contactos: { 351910000001: { saltar: hoje } } }), 0);
});
t('o mesmo número escrito de formas diferentes é a mesma cliente', () => { a.equal(chaveTel('+351 910 000 001'), chaveTel('910000001')); a.equal(chaveTel('00351910000001'), '351910000001'); a.equal(chaveTel('S/N'), ''); });
t('texto', () => a.equal(texto('avaliacao', { nome: 'Ana Reis' }, { loja: 'Studio Aurora', link: 'L' }), 'Olá, Ana! Obrigada pela visita ao Studio Aurora. Se tiver um minuto, deixe-nos uma avaliação: L'));
t('a cópia das funções está igual', () => a.equal(fs.readFileSync(__dirname + '/../functions/lembretes.js', 'utf8'), fs.readFileSync(__dirname + '/../public/lembretes.js', 'utf8')));
