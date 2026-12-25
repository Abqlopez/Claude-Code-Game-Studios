// PROTOTYPE - NOT FOR PRODUCTION
// ---- The camp screen for the company: trust, talk and bonds -------------------------------
let campPick = null, campMsg = '', resetArm = false;
const openCompany = () => { campPick = null; campMsg = ''; resetArm = false; scene = 'company'; };
function drawCompany() {
  buttons = []; clear('#241d14');
  text(T.company_title, W / 2, 40, 30, '#ffe2a0', 'center', true);
  text(T.company_sub, W / 2, 64, 13, '#d8c8a8', 'center');
  CLASS_ORDER.forEach((c, col) => leadersOf(c).forEach((k, row) => {
    if (camp && !camp.joined.includes(k)) return;
    const x = 20 + col * 250, y = 78 + row * 118, v = trustOf(k), gone = company.gone[k], full = v >= TRUST.full;
    btn(x, y, 240, 110, '', () => { campPick = campPick === k ? null : k; campMsg = ''; }, { hot: campPick === k });
    text(KINDS[k].short, x + 10, y + 20, 16, gone ? '#8a7a6a' : '#fff4d8', 'left', true);
    const tag = gone ? T['is_' + gone] : company.hurt[k] ? T.is_hurt : full ? T.is_loyal : v <= TRUST.argue ? T.is_angry : v <= TRUST.complain ? T.is_unhappy : '';
    text(tag, x + 230, y + 20, 12, gone || v <= TRUST.complain ? '#ff8a7a' : '#9ad08a', 'right', true);
    ctx.fillStyle = '#120e09'; ctx.fillRect(x + 10, y + 30, 220, 10); ctx.fillStyle = full ? '#ffd75a' : v <= TRUST.complain ? '#d8604a' : '#6fae6a'; ctx.fillRect(x + 10, y + 30, 220 * (gone ? 0 : v) / 100, 10);
    text('+ ' + COMPANY[k][0], x + 10, y + 58, 10, '#9ad08a', 'left');
    text('- ' + COMPANY[k][1], x + 10, y + 74, 10, '#ffa090', 'left');
    text(bondKeys().filter(b => b.split('|').includes(k)).map(b => KINDS[b.split('|').find(o => o !== k)].short + ' ' + compLevel(b)).join(', '), x + 10, y + 96, 11, '#ffd75a', 'left');
  }));
  const k = campPick;
  if (k && !company.gone[k]) {
    const done = company.talked[k] === company.battles + 1;
    text(done ? T.talked : COMPANY[k][2], 24, 458, 15, '#ffe2a0', 'left', true);
    if (!done) { const flip = company.battles % 2; [3, 4].forEach((j, i) => btn(24 + (flip ? 1 - i : i) * 330, 470, 320, 34, COMPANY[k][j], () => { talk(k, j === 3); campMsg = j === 3 ? T.reply_good(KINDS[k].short) : T.reply_bad(KINDS[k].short); }, { size: 13 })); }
    text(T.bond_with, 24, 528, 13, '#c9b48a', 'left');
    LEADERS().filter(o => (!camp || camp.joined.includes(o)) && !company.gone[o] && KINDS[o].cls !== KINDS[k].cls && (company.side[pairKey(k, o)] || 0) > 0 && !PRESET_BONDS[pairKey(k, o)] && !hasMade(pairKey(k, o))).slice(0, 7)
      .forEach((o, i) => btn(150 + i * 155, 514, 148, 28, KINDS[o].short, () => { campMsg = makeBond(k, o) || T.bonded(KINDS[k].short, KINDS[o].short); }, { off: !!canBond(k, o), size: 12 }));
  }
  text(campMsg, 24, 566, 14, '#9ee7ff', 'left');
  company.log.slice(0, 4).forEach((s, i) => text(s, 24, 590 + i * 18, 12, '#c9b48a', 'left'));
  if (!camp) btn(940, 560, 150, 46, resetArm ? T.reset_sure : T.reset_company, () => { if (resetArm) { company = freshCompany(); saveCompany(); openCompany(); } else resetArm = true; });
  btn(1110, 560, 140, 46, T.back, () => { scene = camp ? 'campfire' : 'squad'; });
}
