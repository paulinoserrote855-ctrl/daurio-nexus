const CHAVE_API_GEMINI = "COLA_AQUI_A_TUA_NOVA_CHAVE_API";

let movimentos = JSON.parse(localStorage.getItem("nexus_dados_v7")) || [];
let metas = JSON.parse(localStorage.getItem("nexus_metas_v7")) || [];
let planilha = JSON.parse(localStorage.getItem("nexus_planilha_v7")) || [];
let usuarios = JSON.parse(localStorage.getItem("nexus_usuarios_v7")) || [
  { nome: "Dáurio (Dono)", email: "admin@daurionexus.ao", senha: "admin", metodo: "Sistema", bloqueado: false, data: new Date().toLocaleDateString('pt-PT') }
];
let cartoes = JSON.parse(localStorage.getItem("nexus_cartoes_v7")) || [
  { nome: "BAI", final: "1042", cor: "linear-gradient(135deg, #2563eb, #1e40af)" },
  { nome: "BFA", final: "8831", cor: "linear-gradient(135deg, #f59e0b, #d97706)" },
  { nome: "BCS", final: "3390", cor: "linear-gradient(135deg, #10b981, #047857)" },
  { nome: "Carteira", final: "CASH", cor: "linear-gradient(135deg, #8b5cf6, #5b21b6)" }
];

let senhaMestra = localStorage.getItem("nexus_senha_mestra") || "Daurio@2026";
let modoManutencao = localStorage.getItem("nexus_manutencao") === "true";
let avisoGlobal = localStorage.getItem("nexus_aviso_global") || "";
let modoPrivado = localStorage.getItem("nexus_privado") === "true";
let usuarioLogado = null;
let modoRegisto = false;

function fecharModal(id) { document.getElementById(id).style.display = "none"; }

// Alternar entre Entrar e Criar Conta
document.getElementById("btn-alternar-auth").addEventListener("click", () => {
  modoRegisto = !modoRegisto;
  document.getElementById("box-nome-registo").style.display = modoRegisto ? "block" : "none";
  document.getElementById("btn-auth-principal").textContent = modoRegisto ? "Criar Conta Segura" : "Entrar com Segurança";
  document.getElementById("texto-alternar-auth").textContent = modoRegisto ? "Já tens uma conta?" : "Ainda não tens conta?";
  document.getElementById("btn-alternar-auth").textContent = modoRegisto ? "Iniciar Sessão" : "Criar Conta";
});

function concluirLogin(userObj) {
  if (modoManutencao && userObj.email !== "admin@daurionexus.ao") {
    return alert("🚧 O Dáurio Nexus está em manutenção temporária pelo Administrador. Tenta mais tarde.");
  }
  if (userObj.bloqueado) {
    return alert("🚫 Esta conta foi bloqueada pelo Administrador.");
  }
  usuarioLogado = userObj;
  document.getElementById("tela-login").style.display = "none";
  document.getElementById("modal-google").style.display = "none";
  document.getElementById("app-principal").style.display = "block";
  atualizarTudo();
}

// Login / Registo com E-mail e Senha Verificada
document.getElementById("btn-auth-principal").addEventListener("click", () => {
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const senha = document.getElementById("login-senha").value.trim();
  if (!email.includes("@") || senha.length < 6) {
    return alert("Insere um e-mail válido e uma palavra-passe com pelo menos 6 caracteres.");
  }

  const existente = usuarios.find(u => u.email === email);
  if (modoRegisto) {
    if (existente) return alert("Este e-mail já está registado! Muda para 'Iniciar Sessão'.");
    const nome = document.getElementById("reg-nome").value.trim() || email.split("@")[0];
    const novoUser = { nome, email, senha, metodo: "E-mail", bloqueado: false, data: new Date().toLocaleString('pt-PT') };
    usuarios.push(novoUser);
    localStorage.setItem("nexus_usuarios_v7", JSON.stringify(usuarios));
    concluirLogin(novoUser);
  } else {
    if (!existente) return alert("Conta não encontrada! Clica em 'Criar Conta' primeiro.");
    if (existente.senha !== senha) return alert("❌ Palavra-passe incorreta! Acesso negado.");
    concluirLogin(existente);
  }
});

// Login Google com Verificação
document.getElementById("btn-google").addEventListener("click", () => {
  document.getElementById("modal-google").style.display = "flex";
});

document.getElementById("btn-confirmar-google").addEventListener("click", () => {
  const nome = document.getElementById("google-nome").value.trim();
  const email = document.getElementById("google-email").value.trim().toLowerCase();
  const senha = document.getElementById("google-senha").value.trim();
  if (!email.includes("@gmail.com") || senha.length < 6) {
    return alert("Insere um @gmail.com válido e uma senha com pelo menos 6 caracteres.");
  }
  let user = usuarios.find(u => u.email === email);
  if (user) {
    if (user.senha !== senha) return alert("❌ Senha incorreta para esta conta Google!");
  } else {
    user = { nome: nome || email.split("@")[0], email, senha, metodo: "Google", bloqueado: false, data: new Date().toLocaleString('pt-PT') };
    usuarios.push(user);
    localStorage.setItem("nexus_usuarios_v7", JSON.stringify(usuarios));
  }
  concluirLogin(user);
});

// ACESSO SECRETO DO ADMINISTRADOR (5 CLIQUES NO TÍTULO)
let cliquesTitulo = 0;
let timerCliques = null;
document.getElementById("titulo-secreto-admin").addEventListener("click", () => {
  cliquesTitulo++;
  clearTimeout(timerCliques);
  timerCliques = setTimeout(() => { cliquesTitulo = 0; }, 2000);
  if (cliquesTitulo >= 5) {
    cliquesTitulo = 0;
    document.getElementById("modal-admin-login").style.display = "flex";
  }
});

document.getElementById("btn-validar-admin").addEventListener("click", () => {
  const digitada = document.getElementById("input-senha-mestra").value.trim();
  document.getElementById("input-senha-mestra").value = "";
  if (digitada === senhaMestra) {
    fecharModal("modal-admin-login");
    irParaAba("aba-admin");
  } else {
    alert("🚫 Senha Mestra incorreta! Acesso restrito.");
  }
});

document.getElementById("btn-sair").addEventListener("click", () => {
  usuarioLogado = null;
  document.getElementById("app-principal").style.display = "none";
  document.getElementById("tela-login").style.display = "flex";
});
function irParaAba(idAba, btnClicado) {
  document.querySelectorAll(".aba").forEach(a => a.classList.remove("ativa"));
  document.getElementById(idAba).classList.add("ativa");
  if (btnClicado) {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("ativo"));
    btnClicado.classList.add("ativo");
  }
}

document.getElementById("btn-privacidade").addEventListener("click", () => {
  modoPrivado = !modoPrivado;
  localStorage.setItem("nexus_privado", modoPrivado);
  document.querySelectorAll(".valor-privado").forEach(el => el.classList.toggle("oculto", modoPrivado));
});

function atualizarTudo() {
  if (usuarioLogado) document.getElementById("saudacao-perfil").textContent = `Olá, ${usuarioLogado.nome}`;

  // Aviso Global do Admin
  const boxAviso = document.getElementById("aviso-global-admin");
  if (avisoGlobal) {
    boxAviso.style.display = "flex";
    document.getElementById("texto-aviso-global").textContent = avisoGlobal;
  } else {
    boxAviso.style.display = "none";
  }

  ["conta", "conta-origem", "conta-destino"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = cartoes.map(c => `<option value="${c.nome}">${c.nome}</option>`).join("");
  });
  const fBanco = document.getElementById("filtro-banco");
  const bAtual = fBanco.value || "TODOS";
  fBanco.innerHTML = `<option value="TODOS">Todos Bancos</option>` + cartoes.map(c => `<option value="${c.nome}">${c.nome}</option>`).join("");
  fBanco.value = bAtual;

  let receitas = 0, despesas = 0, gastoNec = 0, gastoDes = 0, gastoPou = 0;
  let saldosPorConta = {};
  cartoes.forEach(c => saldosPorConta[c.nome] = 0);

  const txtF = document.getElementById("filtro-texto").value.toLowerCase();
  const listaMov = document.getElementById("lista-movimentos-cards");
  listaMov.innerHTML = "";

  movimentos.forEach((m, i) => {
    saldosPorConta[m.conta] = (saldosPorConta[m.conta] || 0) + (m.tipo === "receita" ? m.valor : -m.valor);
    if (m.categoria !== "Transferência") {
      if (m.tipo === "receita") receitas += m.valor;
      else {
        despesas += m.valor;
        if (m.categoria === "Necessidades") gastoNec += m.valor;
        if (m.categoria === "Desejos") gastoDes += m.valor;
        if (m.categoria === "Poupança") gastoPou += m.valor;
      }
    }

    if (m.descricao.toLowerCase().includes(txtF) && (bAtual === "TODOS" || m.conta === bAtual)) {
      const cor = m.tipo === "receita" ? "#15803d" : "#b91c1c";
      const btnComp = m.comprovativo ? `<button type="button" class="btn-comp" onclick="baixarComprovativo(${i})">📥 Anexo</button>` : `<button type="button" class="btn-comp" onclick="gerarReciboTexto(${i})">🧾 Recibo</button>`;
      listaMov.innerHTML += `<div class="mov-item"><div><strong style="font-size:0.86rem;">${m.descricao}</strong><div style="font-size:0.72rem; color:#78716c;">${m.conta} • ${m.data}</div></div><div style="display:flex; align-items:center; gap:5px;"><span class="valor-privado" style="color:${cor}; font-weight:bold; font-size:0.84rem;">${m.tipo === 'receita' ? '+' : '-'}${m.valor.toLocaleString('pt-AO')} Kz</span>${btnComp}<button type="button" class="btn-apagar" onclick="apagarMov(${i})">X</button></div></div>`;
    }
  });

  // Alerta Vermelho ou Verde
  const banner = document.getElementById("banner-alerta-gastos");
  const razaoGasto = receitas > 0 ? (despesas / receitas) : (despesas > 0 ? 1 : 0);
  if (razaoGasto >= 0.75) {
    banner.className = "alerta-banner alerta-vermelho";
    document.getElementById("icone-alerta").textContent = "🚨";
    document.getElementById("texto-alerta").innerHTML = `<strong>Alerta de Gastos!</strong> Já consumiste ${Math.round(razaoGasto * 100)}% das tuas entradas. Reduz despesas!`;
  } else {
    banner.className = "alerta-banner alerta-verde";
    document.getElementById("icone-alerta").textContent = "🌟";
    document.getElementById("texto-alerta").innerHTML = `<strong>Continua assim!</strong> Excelente controlo financeiro.`;
  }

  // Cartões
  document.getElementById("lista-cartoes-visuais").innerHTML = cartoes.map(c => `
    <div class="cartao-banco" style="background:${c.cor};">
      <div style="display:flex; justify-content:space-between; align-items:center;"><span style="font-weight:800;">🏦 ${c.nome.toUpperCase()}</span><div class="cartao-chip"></div></div>
      <div><div style="font-size:0.68rem; opacity:0.85;">Saldo Disponível</div><div class="valor-privado" style="font-size:1.18rem; font-weight:bold;">${(saldosPorConta[c.nome] || 0).toLocaleString('pt-AO')} Kz</div></div>
      <div style="display:flex; justify-content:space-between; font-size:0.7rem; opacity:0.9;"><span>•••• ${c.final}</span><span>DÁURIO NEXUS</span></div>
    </div>`).join("");

  document.getElementById("saldo-total").textContent = `${(receitas - despesas).toLocaleString('pt-AO')} Kz`;
  document.getElementById("total-receitas").textContent = `${receitas.toLocaleString('pt-AO')} Kz`;
  document.getElementById("total-despesas").textContent = `${despesas.toLocaleString('pt-AO')} Kz`;

  // Gráfico Rosca
  document.getElementById("pct-gasto-total").textContent = `${receitas > 0 ? Math.min(100, Math.round((despesas / receitas) * 100)) : 0}%`;
  document.getElementById("txt-necessidades").textContent = `${receitas > 0 ? Math.round((gastoNec / receitas) * 100) : 0}%`;
  document.getElementById("txt-desejos").textContent = `${receitas > 0 ? Math.round((gastoDes / receitas) * 100) : 0}%`;
  document.getElementById("txt-poupanca").textContent = `${receitas > 0 ? Math.round((gastoPou / receitas) * 100) : 0}%`;
  const totalG = gastoNec + gastoDes + gastoPou;
  if (totalG > 0) {
    const p1 = (gastoNec / totalG) * 100, p2 = p1 + (gastoDes / totalG) * 100;
    document.getElementById("grafico-rosca").style.background = `conic-gradient(#d97706 0% ${p1}%, #f59e0b ${p1}% ${p2}%, #15803d ${p2}% 100%)`;
  }

  // Atualizar Painel Admin Completo
  document.getElementById("chk-manutencao").checked = modoManutencao;
  document.getElementById("admin-total-users").textContent = usuarios.length;
  document.getElementById("admin-total-movs").textContent = movimentos.length;
  document.getElementById("admin-volume-total").textContent = `${(receitas + despesas).toLocaleString('pt-AO')} Kz`;
  document.getElementById("admin-lista-usuarios").innerHTML = usuarios.map((u, idx) => `
    <div class="mov-item">
      <div><strong>${u.nome}</strong> ${u.bloqueado ? '🚫' : '✅'}<br><small style="color:#78716c;">${u.email} (${u.metodo})</small></div>
      ${idx > 0 ? `<div style="display:flex; gap:4px;">
        <button type="button" class="btn-comp" onclick="alternarBloqueioUser(${idx})">${u.bloqueado ? 'Desbloquear' : 'Bloquear'}</button>
        <button type="button" class="btn-apagar" onclick="removerUsuario(${idx})">X</button>
      </div>` : `<span style="font-size:0.72rem; color:#d97706; font-weight:bold;">Dono</span>`}
    </div>`).join("");

  renderizarPlanilhaEMetas();
  localStorage.setItem("nexus_dados_v7", JSON.stringify(movimentos));
  localStorage.setItem("nexus_metas_v7", JSON.stringify(metas));
  localStorage.setItem("nexus_planilha_v7", JSON.stringify(planilha));
  localStorage.setItem("nexus_cartoes_v7", JSON.stringify(cartoes));
  document.querySelectorAll(".valor-privado").forEach(el => el.classList.toggle("oculto", modoPrivado));
}
// Comandos Exclusivos do Administrador
function alternarManutencao() {
  modoManutencao = document.getElementById("chk-manutencao").checked;
  localStorage.setItem("nexus_manutencao", modoManutencao);
  alert(modoManutencao ? "🚧 Modo Manutenção ATIVADO." : "✅ Modo Manutenção DESATIVADO.");
}

document.getElementById("btn-enviar-aviso").addEventListener("click", () => {
  avisoGlobal = document.getElementById("input-aviso-admin").value.trim();
  localStorage.setItem("nexus_aviso_global", avisoGlobal);
  document.getElementById("input-aviso-admin").value = "";
  atualizarTudo();
  alert("Aviso publicado para todos os utilizadores!");
});

document.getElementById("btn-limpar-aviso").addEventListener("click", () => {
  avisoGlobal = "";
  localStorage.removeItem("nexus_aviso_global");
  atualizarTudo();
});

document.getElementById("btn-salvar-mestra").addEventListener("click", () => {
  const nova = document.getElementById("nova-senha-mestra").value.trim();
  if (nova.length < 6) return alert("A Senha Mestra deve ter pelo menos 6 caracteres.");
  senhaMestra = nova;
  localStorage.setItem("nexus_senha_mestra", senhaMestra);
  document.getElementById("nova-senha-mestra").value = "";
  alert("Senha Mestra atualizada com sucesso!");
});

function alternarBloqueioUser(idx) {
  usuarios[idx].bloqueado = !usuarios[idx].bloqueado;
  localStorage.setItem("nexus_usuarios_v7", JSON.stringify(usuarios));
  atualizarTudo();
}

function removerUsuario(idx) {
  usuarios.splice(idx, 1);
  localStorage.setItem("nexus_usuarios_v7", JSON.stringify(usuarios));
  atualizarTudo();
}

document.getElementById("btn-relatorio-admin").addEventListener("click", () => {
  const auditoria = { dataAuditoria: new Date().toLocaleString('pt-PT'), usuarios, movimentos, planilha, cartoes };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(auditoria, null, 2)], { type: "application/json" }));
  link.download = "Auditoria_Admin_Daurio_Nexus.json";
  link.click();
});

// Planilhas & Metas
function renderizarPlanilhaEMetas() {
  let somaPlanilha = 0;
  document.getElementById("corpo-planilha").innerHTML = planilha.map((item, i) => {
    const sub = item.qtd * item.preco; somaPlanilha += sub;
    return `<tr><td>${item.nome}</td><td>${item.qtd}</td><td>${item.preco.toLocaleString('pt-AO')}</td><td><strong>${sub.toLocaleString('pt-AO')}</strong></td><td><button type="button" class="btn-apagar" onclick="apagarLinhaPlanilha(${i})">X</button></td></tr>`;
  }).join("");
  document.getElementById("total-planilha").textContent = `${somaPlanilha.toLocaleString('pt-AO')} Kz`;

  document.getElementById("lista-metas").innerHTML = metas.map((mt, i) => {
    let pct = Math.min(100, Math.round((mt.guardado / mt.alvo) * 100));
    return `<div class="meta-card"><div style="display:flex; justify-content:space-between;"><strong>🎯 ${mt.nome}</strong><button type="button" class="btn-apagar" onclick="apagarMeta(${i})">X</button></div><small>${mt.guardado.toLocaleString('pt-AO')} / ${mt.alvo.toLocaleString('pt-AO')} Kz (${pct}%)</small><div class="barra-fundo" style="margin:5px 0;"><div class="barra-progresso" style="width:${pct}%"></div></div><div style="display:flex; gap:6px;"><input type="number" id="add-meta-${i}" placeholder="Kz" style="margin:0; padding:6px;"><button type="button" class="btn-dourado" style="width:auto; margin:0; padding:6px 10px;" onclick="pouparMeta(${i})">+ Poupar</button></div></div>`;
  }).join("");
}

document.getElementById("btn-add-linha-planilha").addEventListener("click", () => {
  const nome = document.getElementById("plan-item").value.trim();
  const qtd = parseFloat(document.getElementById("plan-qtd").value) || 1;
  const preco = parseFloat(document.getElementById("plan-preco").value);
  if (!nome || isNaN(preco)) return alert("Insere item e preço.");
  planilha.push({ nome, qtd, preco });
  document.getElementById("plan-item").value = ""; document.getElementById("plan-qtd").value = ""; document.getElementById("plan-preco").value = "";
  atualizarTudo();
});

function apagarLinhaPlanilha(i) { planilha.splice(i, 1); atualizarTudo(); }
document.getElementById("btn-baixar-planilha").addEventListener("click", () => {
  if (planilha.length === 0) return alert("Planilha vazia.");
  let csv = "Item;Quantidade;Preco Unitario;Total\n" + planilha.map(p => `${p.nome};${p.qtd};${p.preco};${p.qtd * p.preco}`).join("\n");
  const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = "Planilha_Nexus.csv"; link.click();
});

function baixarComprovativo(i) { const m = movimentos[i]; const l = document.createElement("a"); l.href = m.comprovativo; l.download = `Comprovativo_${m.descricao}`; l.click(); }
function gerarReciboTexto(i) { const m = movimentos[i]; const l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([`RECIBO NEXUS\n${m.descricao}: ${m.valor} Kz (${m.conta})`], { type: "text/plain" })); l.download = `Recibo_${m.descricao}.txt`; l.click(); }
function apagarMov(i) { movimentos.splice(i, 1); atualizarTudo(); }
function apagarMeta(i) { metas.splice(i, 1); atualizarTudo(); }
function pouparMeta(i) { const v = parseFloat(document.getElementById(`add-meta-${i}`).value); if (!isNaN(v) && v > 0) { metas[i].guardado += v; atualizarTudo(); } }
function adicionarBolhaChat(texto, tipo) {
  const box = document.getElementById("chat-mensagens");
  const div = document.createElement("div");
  div.className = tipo === "user" ? "msg-user" : "msg-bot";
  div.innerHTML = texto.replace(/\n/g, "<br>");
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function responderPeloSistema(pergunta) {
  const p = pergunta.toLowerCase();
  let rec = 0, desp = 0, saldos = {};
  cartoes.forEach(c => saldos[c.nome] = 0);
  movimentos.forEach(m => {
    saldos[m.conta] = (saldos[m.conta] || 0) + (m.tipo === "receita" ? m.valor : -m.valor);
    if (m.categoria !== "Transferência") { if (m.tipo === "receita") rec += m.valor; else desp += m.valor; }
  });
  const saldoTotal = rec - desp;

  if (p.includes("saldo") || p.includes("quanto") || p.includes("banco")) {
    let detalhes = Object.entries(saldos).map(([b, v]) => `• <strong>${b}</strong>: ${v.toLocaleString('pt-AO')} Kz`).join("\n");
    return `💰 Património total: <strong>${saldoTotal.toLocaleString('pt-AO')} Kz</strong>.\n\nPor conta:\n${detalhes}`;
  }
  if (p.includes("maior gasto") || p.includes("despesa")) {
    const apenasDesp = movimentos.filter(m => m.tipo === "despesa" && m.categoria !== "Transferência");
    if (apenasDesp.length === 0) return "Ainda não tens despesas registadas! 🎉";
    const maior = apenasDesp.reduce((a, b) => a.valor > b.valor ? a : b);
    return `📉 Maior gasto: <strong>"${maior.descricao}"</strong> (${maior.valor.toLocaleString('pt-AO')} Kz no ${maior.conta}).`;
  }
  if (p.includes("meta") || p.includes("planilha")) {
    const totPlan = planilha.reduce((acc, item) => acc + (item.qtd * item.preco), 0);
    return `🎯 Tens <strong>${metas.length} meta(s)</strong> e a planilha soma <strong>${totPlan.toLocaleString('pt-AO')} Kz</strong>.`;
  }
  return `🤖 Resumo do sistema:\n• Entradas: <strong>${rec.toLocaleString('pt-AO')} Kz</strong>\n• Saídas: <strong>${desp.toLocaleString('pt-AO')} Kz</strong>\n• Saldo: <strong>${saldoTotal.toLocaleString('pt-AO')} Kz</strong>`;
}

async function processarRespostaIA(pergunta) {
  const p = pergunta.trim(); if (!p) return;
  adicionarBolhaChat(p, "user");
  let respostaFinal = responderPeloSistema(p);
  if (CHAVE_API_GEMINI && !CHAVE_API_GEMINI.includes("COLA_AQUI")) {
    try {
      const res = await fetch(`https://googleapis.com{CHAVE_API_GEMINI}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: `Responde com base nestes dados: ${respostaFinal}` }] }, contents: [{ parts: [{ text: p }] }] })
      });
      const dados = await res.json();
      if (dados.candidates) respostaFinal = dados.candidates[0].content.parts[0].text;
    } catch (e) {}
  }
  adicionarBolhaChat(respostaFinal, "bot");
}

function perguntarRapido(txt) { processarRespostaIA(txt); }
document.getElementById("btn-msg-ia").addEventListener("click", () => { const i = document.getElementById("pergunta-ia"); processarRespostaIA(i.value); i.value = ""; });

document.getElementById("btn-add-mov").addEventListener("click", () => {
  const desc = document.getElementById("descricao").value.trim();
  const val = parseFloat(document.getElementById("valor").value);
  const arq = document.getElementById("arquivo-comprovativo");
  if (!desc || isNaN(val) || val <= 0) return alert("Preenche descrição e valor.");
  const guardar = (b64 = null) => {
    movimentos.unshift({ descricao: desc, valor: val, conta: document.getElementById("conta").value, tipo: document.getElementById("tipo").value, categoria: document.getElementById("categoria").value, data: new Date().toLocaleDateString('pt-PT'), comprovativo: b64 });
    document.getElementById("descricao").value = ""; document.getElementById("valor").value = ""; arq.value = "";
    atualizarTudo(); alert("Guardado!");
  };
  if (arq.files.length > 0) { const r = new FileReader(); r.onload = e => guardar(e.target.result); r.readAsDataURL(arq.files[0]); } else guardar();
});

document.getElementById("btn-criar-cartao").addEventListener("click", () => {
  const nome = document.getElementById("novo-cartao-nome").value.trim();
  if (!nome) return alert("Nome obrigatório.");
  cartoes.push({ nome, final: document.getElementById("novo-cartao-final").value.trim() || "0000", cor: document.getElementById("novo-cartao-cor").value });
  document.getElementById("novo-cartao-nome").value = ""; atualizarTudo(); alert("Cartão adicionado!");
});

document.getElementById("btn-criar-meta").addEventListener("click", () => {
  const nome = document.getElementById("nome-meta").value.trim();
  const alvo = parseFloat(document.getElementById("alvo-meta").value);
  if (!nome || isNaN(alvo)) return alert("Preenche os dados.");
  metas.push({ nome, alvo, guardado: 0 }); document.getElementById("nome-meta").value = ""; document.getElementById("alvo-meta").value = ""; atualizarTudo();
});

document.getElementById("btn-transferir").addEventListener("click", () => {
  const val = parseFloat(document.getElementById("valor-transf").value);
  const orig = document.getElementById("conta-origem").value, dest = document.getElementById("conta-destino").value;
  if (isNaN(val) || val <= 0 || orig === dest) return alert("Verifica contas e valor.");
  const d = new Date().toLocaleDateString('pt-PT');
  movimentos.unshift({ descricao: `Transf. para ${dest}`, valor: val, conta: orig, tipo: "despesa", categoria: "Transferência", data: d });
  movimentos.unshift({ descricao: `Recebido de ${orig}`, valor: val, conta: dest, tipo: "receita", categoria: "Transferência", data: d });
  document.getElementById("valor-transf").value = ""; atualizarTudo(); irParaAba("aba-painel", document.querySelectorAll(".nav-btn")[0]);
});

document.getElementById("btn-sms").addEventListener("click", () => {
  const sms = document.getElementById("texto-sms").value.trim();
  if (!sms) return alert("Cola o SMS.");
  const nums = sms.replace(/\./g, "").match(/\d+/g);
  const val = nums ? Math.max(...nums.map(Number)) : 0;
  if (val <= 0) return alert("Valor não encontrado.");
  movimentos.unshift({ descricao: "SMS Bancário", valor: val, conta: sms.toLowerCase().includes("bfa") ? "BFA" : "BAI", tipo: sms.toLowerCase().includes("credito") ? "receita" : "despesa", categoria: "Necessidades", data: new Date().toLocaleDateString('pt-PT') });
  document.getElementById("texto-sms").value = ""; atualizarTudo(); alert("SMS registado!");
});

document.getElementById("btn-mudar-senha-user").addEventListener("click", () => {
  const nova = document.getElementById("input-nova-senha-user").value.trim();
  if (nova.length < 6) return alert("Mínimo 6 caracteres.");
  if (usuarioLogado) { usuarioLogado.senha = nova; localStorage.setItem("nexus_usuarios_v7", JSON.stringify(usuarios)); document.getElementById("input-nova-senha-user").value = ""; alert("Palavra-passe atualizada!"); }
});

document.getElementById("btn-exportar-backup").addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify({ movimentos, metas, planilha, cartoes, usuarios })], { type: "application/json" }));
  link.download = "Backup_Daurio_Nexus.json"; link.click();
});
