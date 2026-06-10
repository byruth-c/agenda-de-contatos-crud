/* =========================================================
   main.js — Agenda de Contatos
   Responsabilidades:
     - Carregar e renderizar contatos
     - Validação client-side
     - Comunicação assíncrona com api.php via Fetch API
     - Atualização dinâmica da interface (sem reload)
   ========================================================= */

const API = 'php/api.php';

// ── Referências DOM ──────────────────────────────────────
const lista          = document.getElementById('listaContatos');
const emptyMsg       = document.getElementById('emptyMsg');
const inputBusca     = document.getElementById('inputBusca');
const feedbackEl     = document.getElementById('feedback');

// Modal principal
const modal          = document.getElementById('modal');
const modalTitulo    = document.getElementById('modalTitulo');
const btnNovoContato = document.getElementById('btnNovoContato');
const btnFecharModal = document.getElementById('btnFecharModal');
const btnCancelar    = document.getElementById('btnCancelar');
const btnSalvar      = document.getElementById('btnSalvar');

const inputId        = document.getElementById('inputId');
const inputNome      = document.getElementById('inputNome');
const inputTelefone  = document.getElementById('inputTelefone');
const inputEmail     = document.getElementById('inputEmail');
const inputEndereco  = document.getElementById('inputEndereco');
const inputObs       = document.getElementById('inputObs');

const erroNome       = document.getElementById('erroNome');
const erroTelefone   = document.getElementById('erroTelefone');
const erroEmail      = document.getElementById('erroEmail');

// Modal de confirmação de exclusão
const modalConfirm      = document.getElementById('modalConfirm');
const nomeExcluirEl     = document.getElementById('nomeExcluir');
const btnConfirmarExcluir = document.getElementById('btnConfirmarExcluir');
const btnCancelarExcluir  = document.getElementById('btnCancelarExcluir');

// Estado em memória
let contatos = [];
let idParaExcluir = null;

// ── Inicialização ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', carregarContatos);

// ── Eventos ──────────────────────────────────────────────
btnNovoContato.addEventListener('click', () => abrirModal());
btnFecharModal.addEventListener('click', fecharModal);
btnCancelar.addEventListener('click', fecharModal);
btnSalvar.addEventListener('click', salvarContato);
btnCancelarExcluir.addEventListener('click', fecharModalConfirm);
btnConfirmarExcluir.addEventListener('click', confirmarExcluir);

// Fechar modal clicando fora
modal.addEventListener('click', (e) => { if (e.target === modal) fecharModal(); });
modalConfirm.addEventListener('click', (e) => { if (e.target === modalConfirm) fecharModalConfirm(); });

// Busca em tempo real
inputBusca.addEventListener('input', renderizarLista);

// Máscara de telefone
inputTelefone.addEventListener('input', () => {
  let v = inputTelefone.value.replace(/\D/g, '').slice(0, 11);
  if (v.length > 6) {
    v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  } else if (v.length > 2) {
    v = `(${v.slice(0,2)}) ${v.slice(2)}`;
  } else if (v.length > 0) {
    v = `(${v}`;
  }
  inputTelefone.value = v;
});

// ── Carregar contatos ────────────────────────────────────
async function carregarContatos() {
  try {
    const res = await fetch(`${API}?acao=listar`);
    const data = await res.json();
    if (data.sucesso) {
      contatos = data.contatos;
      renderizarLista();
    } else {
      mostrarFeedback('Erro ao carregar contatos: ' + data.mensagem, 'erro');
    }
  } catch (err) {
    mostrarFeedback('Não foi possível conectar ao servidor.', 'erro');
  }
}

// ── Renderizar lista ─────────────────────────────────────
function renderizarLista() {
  const termo = inputBusca.value.toLowerCase().trim();

  const filtrados = contatos.filter(c =>
    c.nome.toLowerCase().includes(termo) ||
    (c.telefone && c.telefone.toLowerCase().includes(termo)) ||
    (c.email && c.email.toLowerCase().includes(termo))
  );

  // Limpa a lista (mantém emptyMsg)
  [...lista.querySelectorAll('.card-contato')].forEach(el => el.remove());

  if (filtrados.length === 0) {
    emptyMsg.classList.remove('hidden');
    return;
  }
  emptyMsg.classList.add('hidden');

  // Ordena por nome
  filtrados
    .slice()
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .forEach(c => lista.appendChild(criarCard(c)));
}

// ── Criar card ───────────────────────────────────────────
function criarCard(contato) {
  const div = document.createElement('div');
  div.className = 'card-contato';
  div.dataset.id = contato.id;

  const iniciais = contato.nome
    .split(' ')
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join('');

  const detalhe = [contato.telefone, contato.email].filter(Boolean).join(' · ');

  div.innerHTML = `
    <div class="avatar">${iniciais}</div>
    <div class="card-info">
      <div class="card-nome">${escapeHtml(contato.nome)}</div>
      <div class="card-detalhe">${escapeHtml(detalhe)}</div>
    </div>
    <div class="card-acoes">
      <button class="btn btn-editar" data-id="${contato.id}">✏️ Editar</button>
      <button class="btn btn-excluir" data-id="${contato.id}">🗑 Excluir</button>
    </div>
  `;

  div.querySelector('.btn-editar').addEventListener('click', () => abrirModal(contato));
  div.querySelector('.btn-excluir').addEventListener('click', () => pedirExcluir(contato));

  return div;
}

// ── Modal: abrir / fechar ────────────────────────────────
function abrirModal(contato = null) {
  limparFormulario();

  if (contato) {
    modalTitulo.textContent = 'Editar Contato';
    inputId.value        = contato.id;
    inputNome.value      = contato.nome      || '';
    inputTelefone.value  = contato.telefone  || '';
    inputEmail.value     = contato.email     || '';
    inputEndereco.value  = contato.endereco  || '';
    inputObs.value       = contato.obs       || '';
  } else {
    modalTitulo.textContent = 'Novo Contato';
  }

  modal.classList.remove('hidden');
  inputNome.focus();
}

function fecharModal() {
  modal.classList.add('hidden');
  limparFormulario();
}

function limparFormulario() {
  inputId.value = '';
  [inputNome, inputTelefone, inputEmail, inputEndereco, inputObs].forEach(el => el.value = '');
  [inputNome, inputTelefone, inputEmail].forEach(el => el.classList.remove('campo-invalido'));
  [erroNome, erroTelefone, erroEmail].forEach(el => el.textContent = '');
}

// ── Validação client-side ─────────────────────────────────
function validarFormulario() {
  let valido = true;

  // Nome
  if (!inputNome.value.trim()) {
    definirErro(inputNome, erroNome, 'O nome é obrigatório.');
    valido = false;
  } else if (inputNome.value.trim().length < 2) {
    definirErro(inputNome, erroNome, 'O nome deve ter ao menos 2 caracteres.');
    valido = false;
  } else {
    limparErro(inputNome, erroNome);
  }

  // Telefone
  const telLimpo = inputTelefone.value.replace(/\D/g, '');
  if (!telLimpo) {
    definirErro(inputTelefone, erroTelefone, 'O telefone é obrigatório.');
    valido = false;
  } else if (telLimpo.length < 10 || telLimpo.length > 11) {
    definirErro(inputTelefone, erroTelefone, 'Informe um telefone válido (10 ou 11 dígitos).');
    valido = false;
  } else {
    limparErro(inputTelefone, erroTelefone);
  }

  // E-mail (opcional, mas se preenchido deve ser válido)
  const email = inputEmail.value.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    definirErro(inputEmail, erroEmail, 'Informe um e-mail válido.');
    valido = false;
  } else {
    limparErro(inputEmail, erroEmail);
  }

  return valido;
}

function definirErro(campo, spanErro, msg) {
  campo.classList.add('campo-invalido');
  spanErro.textContent = msg;
}

function limparErro(campo, spanErro) {
  campo.classList.remove('campo-invalido');
  spanErro.textContent = '';
}

// ── Salvar (criar ou editar) ──────────────────────────────
async function salvarContato() {
  if (!validarFormulario()) return;

  const contato = {
    id:       inputId.value || null,
    nome:     inputNome.value.trim(),
    telefone: inputTelefone.value.trim(),
    email:    inputEmail.value.trim(),
    endereco: inputEndereco.value.trim(),
    obs:      inputObs.value.trim(),
  };

  const acao = contato.id ? 'editar' : 'criar';

  btnSalvar.disabled = true;
  btnSalvar.textContent = 'Salvando...';

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ acao, contato }),
    });

    const data = await res.json();

    if (data.sucesso) {
      if (acao === 'criar') {
        contatos.push(data.contato);
        mostrarFeedback(`Contato "${data.contato.nome}" adicionado com sucesso!`, 'sucesso');
      } else {
        contatos = contatos.map(c => c.id === data.contato.id ? data.contato : c);
        mostrarFeedback(`Contato "${data.contato.nome}" atualizado!`, 'sucesso');
      }
      fecharModal();
      renderizarLista();
    } else {
      mostrarFeedback('Erro: ' + data.mensagem, 'erro');
    }
  } catch (err) {
    mostrarFeedback('Erro de comunicação com o servidor.', 'erro');
  } finally {
    btnSalvar.disabled = false;
    btnSalvar.textContent = '💾 Salvar';
  }
}

// ── Exclusão ─────────────────────────────────────────────
function pedirExcluir(contato) {
  idParaExcluir = contato.id;
  nomeExcluirEl.textContent = contato.nome;
  modalConfirm.classList.remove('hidden');
}

function fecharModalConfirm() {
  modalConfirm.classList.add('hidden');
  idParaExcluir = null;
}

async function confirmarExcluir() {
  if (!idParaExcluir) return;

  btnConfirmarExcluir.disabled = true;

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ acao: 'excluir', id: idParaExcluir }),
    });

    const data = await res.json();

    if (data.sucesso) {
      const nome = contatos.find(c => c.id === idParaExcluir)?.nome || '';
      contatos = contatos.filter(c => c.id !== idParaExcluir);
      fecharModalConfirm();
      renderizarLista();
      mostrarFeedback(`Contato "${nome}" excluído.`, 'sucesso');
    } else {
      mostrarFeedback('Erro ao excluir: ' + data.mensagem, 'erro');
    }
  } catch (err) {
    mostrarFeedback('Erro de comunicação com o servidor.', 'erro');
  } finally {
    btnConfirmarExcluir.disabled = false;
    fecharModalConfirm();
  }
}

// ── Feedback visual ──────────────────────────────────────
let feedbackTimer = null;

function mostrarFeedback(msg, tipo) {
  feedbackEl.textContent = msg;
  feedbackEl.className = `feedback ${tipo}`;
  feedbackEl.classList.remove('hidden');
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    feedbackEl.classList.add('hidden');
  }, 4000);
}

// ── Utilitários ──────────────────────────────────────────
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
