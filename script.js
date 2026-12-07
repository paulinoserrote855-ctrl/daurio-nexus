const DB_KEY = 'daurio_nexus_v2_db';

const defaultDB = {
  masterPass: 'admin123',
  maintenance: false,
  notice: '',
  users: [
    {
      name: 'Paulino Serrote',
      email: 'paulinoserrote855@gmail.com',
      pass: '123456',
      blocked: false,
      cards: [
        { id: 'c1', bank: 'BAI', last4: '1042', theme: 'blue', balance: 0 },
        { id: 'c2', bank: 'BFA', last4: '8831', theme: 'gold', balance: 0 }
      ],
      transactions: [],
      sheet: [],
      goals: []
    }
  ]
};

let db = JSON.parse(localStorage.getItem(DB_KEY)) || defaultDB;
let currentUser = null;
let isAdmin = false;
let isRegisterMode = false;
let hideBalances = false;
let currentTxType = 'entrada';

function saveDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function formatKz(val) {
  if (hideBalances) return '•••••• Kz';
  return Number(val || 0).toLocaleString('pt-AO') + ' Kz';
}

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();
  checkGlobalAlerts();
  bindAuthEvents();
  bindAppEvents();
  bindAdminEvents();
});

function checkGlobalAlerts() {
  const maintBox = document.getElementById('global-maintenance-alert');
  if (db.maintenance) {
    maintBox.textContent = '⚠️ Sistema em Manutenção: apenas o Administrador pode aceder.';
    maintBox.classList.remove('hidden');
  } else {
    maintBox.classList.add('hidden');
  }
}

function bindAuthEvents() {
  document.getElementById('toggle-auth-mode').addEventListener('click', (e) => {
    e.preventDefault();
    isRegisterMode = !isRegisterMode;
    document.getElementById('name-field-group').classList.toggle('hidden', !isRegisterMode);
    document.getElementById('auth-subtitle').textContent = isRegisterMode
      ? 'Cria a tua conta gratuita no Dáurio Nexus'
      : 'Inicia sessão na tua conta verificada';
    document.querySelector('#auth-submit-btn span').textContent = isRegisterMode ? 'Criar Minha Conta' : 'Entrar com Segurança';
    document.getElementById('switch-text').textContent = isRegisterMode ? 'Já tens uma conta?' : 'Ainda não tens conta?';
    e.target.textContent = isRegisterMode ? 'Entrar' : 'Criar Conta';
  });

  document.getElementById('auth-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim().toLowerCase();
    const pass = document.getElementById('auth-password').value;
    const name = document.getElementById('auth-name').value.trim() || 'Utilizador';

    if (db.maintenance) return alert('Sistema em manutenção pelo Administrador.');

    if (isRegisterMode) {
      if (db.users.some(u => u.email === email)) return alert('Este e-mail já está registado.');
      const newUser = {
        name, email, pass, blocked: false,
        cards: [
          { id: 'c' + Date.now(), bank: 'BAI', last4: '1042', theme: 'blue', balance: 0 },
          { id: 'c' + (Date.now() + 1), bank: 'BFA', last4: '8831', theme: 'gold', balance: 0 }
        ],
        transactions: [], sheet: [], goals: []
      };
      db.users.push(newUser);
      saveDB();
      loginUser(newUser, false);
    } else {
      const user = db.users.find(u => u.email === email && u.pass === pass);
      if (!user) return alert('E-mail ou palavra-passe incorretos.');
      if (user.blocked) return alert('Esta conta foi suspensa pelo Administrador.');
      loginUser(user, false);
    }
  });

  document.getElementById('google-login-btn').addEventListener('click', () => {
    if (db.maintenance) return alert('Sistema em manutenção pelo Administrador.');
    let user = db.users.find(u => u.email === 'paulinoserrote855@gmail.com');
    if (!user) {
      user = defaultDB.users[0];
      db.users.push(user);
      saveDB();
    }
    if (user.blocked) return alert('Conta bloqueada pelo Administrador.');
    loginUser(user, false);
  });
}
function loginUser(user, adminFlag) {
  currentUser = user;
  isAdmin = adminFlag;
  document.getElementById('auth-screen').classList.add('hidden');
  document.getElementById('app-container').classList.remove('hidden');
  document.getElementById('user-display-name').textContent = adminFlag ? `${user.name} (Admin)` : user.name;

  const adminCard = document.getElementById('admin-command-center');
  adminCard.classList.toggle('hidden', !adminFlag);

  updateNoticeBanner();
  renderAll();
  if (adminFlag) {
    renderAdminPanel();
    switchTab('tab-mais');
  } else {
    switchTab('tab-painel');
  }
}

function updateNoticeBanner() {
  const banner = document.getElementById('system-notice-banner');
  if (db.notice) {
    document.getElementById('system-notice-text').textContent = db.notice;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

function switchTab(targetId) {
  document.querySelectorAll('.tab-view').forEach(v => v.classList.add('hidden'));
  document.getElementById(targetId).classList.remove('hidden');
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.target === targetId);
  });
  if (window.lucide) lucide.createIcons();
}

function renderAll() {
  if (!currentUser) return;
  renderCards();
  renderSummaryAndBudget();
  renderTransactions();
  renderSheet();
  renderGoals();
  if (window.lucide) lucide.createIcons();
}

function renderCards() {
  const container = document.getElementById('bank-cards-container');
  const bankSelect = document.getElementById('tx-bank');
  const filterSelect = document.getElementById('filter-bank');

  container.innerHTML = '';
  bankSelect.innerHTML = '';
  filterSelect.innerHTML = '<option value="all">Todos Bancos</option>';

  currentUser.cards.forEach(c => {
    container.innerHTML += `
      <div class="bank-card ${c.theme}">
        <div class="card-top"><span>${c.bank}</span><div class="card-chip"></div></div>
        <div class="card-bal">${formatKz(c.balance)}</div>
        <div class="card-foot"><span>•••• ${c.last4}</span><span>DÁURIO NEXUS</span></div>
      </div>`;
    bankSelect.innerHTML += `<option value="${c.id}">${c.bank} (•••• ${c.last4})</option>`;
    filterSelect.innerHTML += `<option value="${c.id}">${c.bank}</option>`;
  });
}

function renderSummaryAndBudget() {
  const totalBal = currentUser.cards.reduce((s, c) => s + Number(c.balance), 0);
  let totalIn = 0, totalOut = 0, nec = 0, des = 0, pou = 0;

  currentUser.transactions.forEach(t => {
    const val = Number(t.amount);
    if (t.type === 'entrada') totalIn += val;
    else {
      totalOut += val;
      if (t.cat === 'necessidades') nec += val;
      if (t.cat === 'desejos') des += val;
      if (t.cat === 'poupanca') pou += val;
    }
  });

  document.getElementById('total-balance').textContent = formatKz(totalBal);
  document.getElementById('total-in').textContent = formatKz(totalIn);
  document.getElementById('total-out').textContent = formatKz(totalOut);

  const base = totalIn > 0 ? totalIn : (totalOut > 0 ? totalOut : 1);
  const pNec = totalOut === 0 ? 0 : Math.min(100, Math.round((nec / base) * 100));
  const pDes = totalOut === 0 ? 0 : Math.min(100, Math.round((des / base) * 100));
  const pPou = totalOut === 0 ? 0 : Math.min(100, Math.round((pou / base) * 100));

  document.getElementById('pct-nec').textContent = pNec + '%';
  document.getElementById('bar-nec').style.width = pNec + '%';
  document.getElementById('pct-des').textContent = pDes + '%';
  document.getElementById('bar-des').style.width = pDes + '%';
  document.getElementById('pct-pou').textContent = pPou + '%';
  document.getElementById('bar-pou').style.width = pPou + '%';
}

function renderTransactions() {
  const list = document.getElementById('transactions-list');
  const query = document.getElementById('search-tx').value.toLowerCase();
  const bankFilter = document.getElementById('filter-bank').value;

  const filtered = currentUser.transactions.filter(t => {
    const matchText = t.desc.toLowerCase().includes(query);
    const matchBank = bankFilter === 'all' || t.bankId === bankFilter;
    return matchText && matchBank;
  });

  if (!filtered.length) {
    list.innerHTML = '<p style="font-size:12px;color:#786d5f;text-align:center;padding:10px;">Sem movimentos registados. Toca em + Lançar.</p>';
    return;
  }

  list.innerHTML = filtered.slice().reverse().map(t => {
    const card = currentUser.cards.find(c => c.id === t.bankId);
    const color = t.type === 'entrada' ? '#15803d' : '#dc2626';
    const sign = t.type === 'entrada' ? '+' : '-';
    return `
      <div class="tx-item">
        <div><strong>${t.desc}</strong><br><small style="color:#786d5f">${card ? card.bank : 'Conta'} • ${t.date}</small></div>
        <strong style="color:${color}">${sign} ${formatKz(t.amount)}</strong>
      </div>`;
  }).join('');
}
function bindAppEvents() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.target));
  });

  document.getElementById('toggle-privacy-btn').addEventListener('click', () => {
    hideBalances = !hideBalances;
    renderAll();
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    currentUser = null;
    isAdmin = false;
    document.getElementById('app-container').classList.add('hidden');
    document.getElementById('auth-screen').classList.remove('hidden');
    checkGlobalAlerts();
  });

  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTxType = btn.dataset.type;
    });
  });

  document.getElementById('tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const desc = document.getElementById('tx-desc').value.trim();
    const amount = Number(document.getElementById('tx-amount').value);
    const bankId = document.getElementById('tx-bank').value;
    const cat = document.getElementById('tx-category').value;

    const card = currentUser.cards.find(c => c.id === bankId);
    if (card) {
      card.balance = currentTxType === 'entrada' ? Number(card.balance) + amount : Number(card.balance) - amount;
    }

    currentUser.transactions.push({
      id: Date.now(), desc, amount, bankId, cat, type: currentTxType,
      date: new Date().toLocaleDateString('pt-AO')
    });
    saveDB();
    e.target.reset();
    renderAll();
    switchTab('tab-painel');
  });

  document.getElementById('search-tx').addEventListener('input', renderTransactions);
  document.getElementById('filter-bank').addEventListener('change', renderTransactions);

  // PLANILHA
  document.getElementById('sheet-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const item = document.getElementById('sh-item').value.trim();
    const qty = Number(document.getElementById('sh-qty').value);
    const price = Number(document.getElementById('sh-price').value);
    currentUser.sheet.push({ item, qty, price, total: qty * price });
    saveDB();
    e.target.reset();
    document.getElementById('sh-qty').value = 1;
    renderSheet();
  });

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    let csv = 'Item;Quantidade;Preco Unitario;Total\n';
    currentUser.sheet.forEach(r => { csv += `${r.item};${r.qty};${r.price};${r.total}\n`; });
    downloadFile('planilha_daurio_nexus.csv', csv, 'text/csv');
  });

  // METAS & NOVO CARTÃO
  document.getElementById('goal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    currentUser.goals.push({
      name: document.getElementById('goal-name').value.trim(),
      target: Number(document.getElementById('goal-target').value)
    });
    saveDB();
    e.target.reset();
    renderGoals();
  });

  document.getElementById('card-form').addEventListener('submit', (e) => {
    e.preventDefault();
    currentUser.cards.push({
      id: 'c' + Date.now(),
      bank: document.getElementById('card-bank-name').value.trim(),
      last4: document.getElementById('card-last4').value.trim(),
      theme: document.getElementById('card-theme').value,
      balance: 0
    });
    saveDB();
    e.target.reset();
    renderAll();
    alert('Cartão adicionado com sucesso!');
  });

  document.getElementById('user-backup-btn').addEventListener('click', () => {
    downloadFile('backup_daurio_nexus.json', JSON.stringify(currentUser, null, 2), 'application/json');
  });

  // CHAT IA DO UTILIZADOR
  document.querySelectorAll('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => handleUserChat(btn.dataset.q));
  });
  document.getElementById('user-chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('user-chat-input');
    handleUserChat(inp.value.trim());
    inp.value = '';
  });
}

function renderSheet() {
  const body = document.getElementById('sheet-body');
  let sum = 0;
  body.innerHTML = currentUser.sheet.map((r, i) => {
    sum += r.total;
    return `<tr><td>${r.item}</td><td>${r.qty}</td><td>${r.price}</td><td><strong>${r.total} Kz</strong></td><td><button onclick="removeSheetRow(${i})" style="border:none;background:none;color:#dc2626;font-weight:bold;">✕</button></td></tr>`;
  }).join('');
  document.getElementById('sheet-total').textContent = sum.toLocaleString('pt-AO') + ' Kz';
}

window.removeSheetRow = function(idx) {
  currentUser.sheet.splice(idx, 1);
  saveDB();
  renderSheet();
};

function renderGoals() {
  const list = document.getElementById('goals-list');
  const saved = currentUser.transactions.filter(t => t.cat === 'poupanca').reduce((s, t) => s + Number(t.amount), 0);
  list.innerHTML = currentUser.goals.map(g => {
    const pct = Math.min(100, Math.round((saved / g.target) * 100));
    return `<div style="margin-top:10px;"><div class="b-info"><strong>${g.name}</strong><span>${pct}% de ${Number(g.target).toLocaleString('pt-AO')} Kz</span></div><div class="progress-track"><div class="progress-fill green" style="width:${pct}%"></div></div></div>`;
  }).join('');
}

function handleUserChat(q) {
  if (!q) return;
  const box = document.getElementById('user-chat-box');
  box.innerHTML += `<div class="msg user">${q}</div>`;
  const ql = q.toLowerCase();
  const total = currentUser.cards.reduce((s, c) => s + Number(c.balance), 0);
  const saidas = currentUser.transactions.filter(t => t.type === 'saida');

  let reply = `O teu património atual é de ${total.toLocaleString('pt-AO')} Kz distribuído por ${currentUser.cards.length} conta(s).`;
  if (ql.includes('gasto') || ql.includes('despesa')) {
    if (!saidas.length) reply = 'Ainda não registaste nenhuma saída. Excelente controlo!';
    else {
      const maior = saidas.reduce((a, b) => Number(a.amount) > Number(b.amount) ? a : b);
      reply = `O teu maior gasto foi "${maior.desc}" no valor de ${Number(maior.amount).toLocaleString('pt-AO')} Kz.`;
    }
  } else if (ql.includes('meta')) {
    reply = currentUser.goals.length ? `Tens ${currentUser.goals.length} meta(s) ativa(s). Continua a reservar 20% das tuas entradas!` : 'Ainda não criaste metas. Vai à aba Mais para definir a tua primeira meta.';
  }
  box.innerHTML += `<div class="msg ai">${reply}</div>`;
  box.scrollTop = box.scrollHeight;
}
function bindAdminEvents() {
  const modal = document.getElementById('admin-login-modal');
  document.getElementById('open-admin-modal-btn').addEventListener('click', () => {
    modal.classList.remove('hidden');
  });
  document.getElementById('cancel-admin-modal').addEventListener('click', () => {
    modal.classList.add('hidden');
  });
  document.getElementById('confirm-admin-login').addEventListener('click', () => {
    const pass = document.getElementById('admin-master-input').value;
    if (pass === db.masterPass) {
      modal.classList.add('hidden');
      document.getElementById('admin-master-input').value = '';
      const adminUser = db.users[0] || defaultDB.users[0];
      loginUser(adminUser, true);
    } else {
      alert('Senha Mestra incorreta!');
    }
  });

  document.getElementById('exit-admin-btn').addEventListener('click', () => {
    isAdmin = false;
    document.getElementById('admin-command-center').classList.add('hidden');
    switchTab('tab-painel');
  });

  document.getElementById('adm-maintenance-toggle').addEventListener('change', (e) => {
    db.maintenance = e.target.checked;
    saveDB();
    alert(db.maintenance ? 'Modo Manutenção ATIVADO.' : 'Modo Manutenção DESATIVADO.');
  });

  document.getElementById('adm-publish-notice').addEventListener('click', () => {
    db.notice = document.getElementById('adm-notice-input').value.trim();
    saveDB();
    updateNoticeBanner();
    alert('Aviso global publicado para todos os utilizadores!');
  });

  document.getElementById('adm-clear-notice').addEventListener('click', () => {
    db.notice = '';
    document.getElementById('adm-notice-input').value = '';
    saveDB();
    updateNoticeBanner();
  });

  document.getElementById('adm-save-master-pass').addEventListener('click', () => {
    const np = document.getElementById('adm-new-master-pass').value.trim();
    if (np.length < 4) return alert('A senha mestra deve ter pelo menos 4 caracteres.');
    db.masterPass = np;
    saveDB();
    document.getElementById('adm-new-master-pass').value = '';
    alert('Nova Senha Mestra guardada com sucesso!');
  });

  document.getElementById('adm-export-audit').addEventListener('click', () => {
    downloadFile('auditoria_sistema_daurio_nexus.json', JSON.stringify(db, null, 2), 'application/json');
  });

  // IA EXECUTIVA DO ADMINISTRADOR
  document.querySelectorAll('.adm-chip').forEach(btn => {
    btn.addEventListener('click', () => handleAdminAI(btn.dataset.q));
  });
  document.getElementById('admin-chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('admin-chat-input');
    handleAdminAI(inp.value.trim());
    inp.value = '';
  });
}

function renderAdminPanel() {
  document.getElementById('adm-maintenance-toggle').checked = db.maintenance;
  document.getElementById('adm-notice-input').value = db.notice || '';

  let totalTx = 0, totalVol = 0;
  db.users.forEach(u => {
    totalTx += u.transactions.length;
    u.transactions.forEach(t => { totalVol += Number(t.amount); });
  });

  document.getElementById('adm-total-users').textContent = db.users.length;
  document.getElementById('adm-total-tx').textContent = totalTx;
  document.getElementById('adm-total-volume').textContent = totalVol.toLocaleString('pt-AO') + ' Kz';

  const list = document.getElementById('adm-users-list');
  list.innerHTML = db.users.map((u, idx) => `
    <div class="adm-user-item">
      <div>
        <strong>${u.name} ${u.blocked ? '🚫' : '✅'}</strong><br>
        <small style="color:#786d5f">${u.email}</small>
      </div>
      <div style="display:flex;gap:5px;">
        ${idx === 0 ? '<span style="font-size:11px;font-weight:700;color:#d97706;">Dono</span>' : `
          <button onclick="toggleBlockUser(${idx})" class="btn-outline-sm">${u.blocked ? 'Ativar' : 'Bloquear'}</button>
          <button onclick="deleteUser(${idx})" class="btn-outline-sm" style="color:#dc2626;">✕</button>
        `}
      </div>
    </div>`).join('');
}

window.toggleBlockUser = function(idx) {
  db.users[idx].blocked = !db.users[idx].blocked;
  saveDB();
  renderAdminPanel();
};

window.deleteUser = function(idx) {
  if (confirm('Eliminar esta conta permanentemente?')) {
    db.users.splice(idx, 1);
    saveDB();
    renderAdminPanel();
  }
};

function handleAdminAI(q) {
  if (!q) return;
  const box = document.getElementById('admin-chat-box');
  box.innerHTML += `<div class="msg user">${q}</div>`;
  const ql = q.toLowerCase();

  let totalTx = 0, totalVol = 0, blockedCount = 0;
  db.users.forEach(u => {
    if (u.blocked) blockedCount++;
    totalTx += u.transactions.length;
    u.transactions.forEach(t => { totalVol += Number(t.amount); });
  });

  let reply = `Relatório Executivo: Temos ${db.users.length} conta(s) registada(s), ${totalTx} movimento(s) e volume total de ${totalVol.toLocaleString('pt-AO')} Kz.`;
  if (ql.includes('utilizador') || ql.includes('conta')) {
    const names = db.users.map(u => `${u.name} (${u.blocked ? 'Bloqueado' : 'Ativo'})`).join(', ');
    reply = `Contas registadas no sistema: ${names}.`;
  } else if (ql.includes('segurança') || ql.includes('manutenção')) {
    reply = `Estado de Segurança: Modo Manutenção está ${db.maintenance ? 'LIGADO' : 'DESLIGADO'}. Existem ${blockedCount} conta(s) bloqueada(s). Senha mestra ativa e auditoria JSON pronta para exportação.`;
  }

  box.innerHTML += `<div class="msg ai">${reply}</div>`;
  box.scrollTop = box.scrollHeight;
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}
