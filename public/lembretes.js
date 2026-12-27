/* Quem vale a pena contactar hoje. Só escolhe e escreve o texto: enviar é sempre com um toque da dona no WhatsApp.
   Usado no painel e no resumo do Telegram (a cópia em functions/ é feita por scripts/nova-loja.mjs). */
(function (g) {
  const PADRAO = {
    diasSemVir: 60, diasAvaliacao: 3, mesesEntreAvaliacoes: 6,
    voltar: 'Olá, {nome}! Já não a vemos há algum tempo no {loja}. Se quiser marcar, as horas livres estão aqui: {link}\n\nSe preferir não receber estas mensagens, diga-nos.',
    avaliacao: 'Olá, {nome}! Obrigada pela visita ao {loja}. Se tiver um minuto, deixe-nos uma avaliação: {link}'
  };
  const dia = 864e5, noDia = s => Date.parse(s + 'T12:00:00Z'), entre = (a, b) => Math.round((noDia(b) - noDia(a)) / dia);
  const chaveTel = (t, ind) => { let n = String(t || '').replace(/\D/g, ''); if (n.startsWith('00')) n = n.slice(2); if (n.length === 9) n = (ind || '351') + n; return n.length >= 11 && n.length <= 15 ? n : ''; };
  const primeiro = n => String(n || '').trim().split(/\s+/)[0] || '';
  /* reservas: lista com id. contactos: { tel: { nao, convite, saltar } }. feitas: marcações já avaliadas. hoje: AAAA-MM-DD */
  function calcular(reservas, { contactos = {}, feitas = {}, hoje, op = {}, indicativo } = {}) {
    const o = { ...PADRAO, ...op }, cli = {};
    reservas.forEach(r => {
      const tel = chaveTel(r.clienteTelemovel, indicativo); if (!tel || !r.dataExata) return;
      const c = cli[tel] = cli[tel] || { tel, visitas: 0, ultima: null, futura: false, pedida: '', resposta: '', aceita: false };
      // conta a última resposta que a cliente deu; quem nunca respondeu não aceita
      if (typeof r.aceitaConvites === 'boolean' && (r.dataRegisto || '') >= c.resposta) { c.resposta = r.dataRegisto || ''; c.aceita = r.aceitaConvites; }
      if (r.status === 'noshow') return;
      if (r.dataExata > hoje) { c.futura = true; return; }
      if (r.dataExata === hoje) { c.futura = true; }
      else { c.visitas++; if (!c.ultima || r.dataExata > c.ultima.dataExata) c.ultima = r; }
      if ((r.avaliacaoPedida || feitas[r.id]) && r.dataExata > c.pedida) c.pedida = r.dataExata;
    });
    const voltar = [], avaliar = [];
    Object.values(cli).forEach(c => {
      const k = contactos[c.tel] || {}, u = c.ultima; if (!u || k.nao) return;
      const d = entre(u.dataExata, hoje), base = { tel: c.tel, nome: u.clienteNome, id: u.id, servico: u.servicoNome, data: u.dataExata, dias: d };
      // um convite por ausência: só volta a aparecer depois de uma nova visita
      if (c.aceita && !c.futura && d >= o.diasSemVir && !(k.convite && k.convite >= u.dataExata)) voltar.push(base);
      if (d <= o.diasAvaliacao && !(k.saltar && k.saltar >= u.dataExata) && !(c.pedida && entre(c.pedida, hoje) < o.mesesEntreAvaliacoes * 30)) avaliar.push(base);
    });
    return { voltar: voltar.sort((a, b) => a.dias - b.dias), avaliar: avaliar.sort((a, b) => a.dias - b.dias) };
  }
  const texto = (tipo, x, { op = {}, loja, link }) => ({ ...PADRAO, ...op })[tipo].replace(/\{(\w+)\}/g, (_, k) => ({ nome: primeiro(x.nome), loja, link, servico: x.servico })[k] ?? '');
  const M = { PADRAO, chaveTel, calcular, texto };
  if (typeof module === 'object' && module.exports) module.exports = M; else g.LEMBRETES = M;
})(typeof window === 'object' ? window : this);
