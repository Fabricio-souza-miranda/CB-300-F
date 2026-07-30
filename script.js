// Limites da CB 300F Twister (KM) - Baseado no Manual
const limites = {
  oleo: { nome: 'Óleo do Motor', limite: 6000 },
  filtroOleo: { nome: 'Filtro de Óleo', limite: 12000 },
  filtroCombustivel: { nome: 'Filtro de Combustível', limite: 12000 },
  filtroAr: { nome: 'Filtro de Ar', limite: 18000 },
  velaIgnicao: { nome: 'Vela de Ignição', limite: 48000 },
  corrente: { nome: 'Corrente (Lubrificar)', limite: 1000 },
};

// Banco de Dados V3
let appState = JSON.parse(localStorage.getItem('twister_state_v3')) || {
  kmPainel: 0, // O que vc digita
  kmOffset: 0, // Acumulador de quando a moto "zera"
  lastOleo: 0, // Sempre salva usando o KM TOTAL
  lastFiltroOleo: 0,
  lastFiltroCombustivel: 0,
  lastFiltroAr: 0,
  lastVelaIgnicao: 0,
  lastCorrente: 0,
};

// Referências da Interface
const uiInputKmAtual = document.getElementById('input-km-atual');
const uiTotalKm = document.getElementById('total-km');
const dashCards = document.getElementById('dash-cards');
const manualContent = document.getElementById('manual-content');

// Inicia App
document.addEventListener('DOMContentLoaded', () => {
  if (appState.kmPainel > 0) {
    uiInputKmAtual.value = appState.kmPainel;
  }
  updateUI();
});

// Calcula o KM GERAL (TOTAL) da moto
function getTotal() {
  return appState.kmOffset + appState.kmPainel;
}

// Evento: Ao digitar o KM ATUAL
uiInputKmAtual.addEventListener('input', (e) => {
  const value = parseInt(e.target.value);
  appState.kmPainel = isNaN(value) ? 0 : value;
  updateUI();
});

// Atualiza a tela e salva os dados
function updateUI() {
  localStorage.setItem('twister_state_v3', JSON.stringify(appState));

  // Atualiza o Display do Total Geral
  uiTotalKm.innerText = formatNumber(getTotal());

  // Renderiza as barras
  renderCards();
}

function formatNumber(num) {
  return Number(num).toLocaleString('pt-BR');
}

// Renderiza as Barras de Status
function renderCards() {
  let totalAtual = getTotal();
  dashCards.innerHTML = '';

  for (const key in limites) {
    const item = limites[key];
    const kmTrocado = appState[`last${capitalize(key)}`];

    // Desgaste: KM Total Atual - O KM Total de quando trocou
    let rodado = totalAtual - kmTrocado;
    if (rodado < 0) rodado = 0;

    let percent = (rodado / item.limite) * 100;
    if (percent > 100) percent = 100;

    let statusClass = 'status-good';
    let bgClass = 'bg-good';
    let statusText = 'TRANQUILO';

    if (percent >= 100) {
      statusClass = 'status-danger';
      bgClass = 'bg-danger';
      statusText = 'VENCIDO';
    } else if (percent >= 80) {
      statusClass = 'status-warn';
      bgClass = 'bg-warn';
      statusText = 'ATENÇÃO';
    }

    const html = `
            <div class="card">
                <div class="card-header">
                    <span class="part-name">${item.nome}</span>
                    <span class="part-status ${statusClass}">${statusText}</span>
                </div>
                <div class="track-bar">
                    <div class="fill-bar ${bgClass}" style="width: ${percent}%"></div>
                </div>
                <div class="card-info">
                    <span>Rodou: <b>${formatNumber(rodado)} km</b></span>
                    <span>Limite: ${formatNumber(item.limite)} km</span>
                </div>
                <button class="btn secondary-btn" onclick="resetPart('${key}', '${item.nome}')">
                    Registrar Troca
                </button>
            </div>
        `;
    dashCards.insertAdjacentHTML('beforeend', html);
  }
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Botão: Zerar Painel
document.getElementById('btn-reset-painel').addEventListener('click', () => {
  if (appState.kmPainel === 0) return;

  showModal({
    title: 'Painel Zerou?',
    desc: 'Confirmar que o painel da moto reiniciou para 0km? O KM Total da vida da moto será mantido na memória.',
    onConfirm: () => {
      appState.kmOffset += appState.kmPainel;
      appState.kmPainel = 0;
      uiInputKmAtual.value = '';
      updateUI();
    },
  });
});

// Botões Registrar Troca
window.resetPart = function (partKey, partName) {
  let total = getTotal();
  if (total <= 0) {
    showModal({
      title: 'Atenção',
      desc: 'Digite o KM ATUAL da moto no topo primeiro.',
    });
    return;
  }

  showModal({
    title: `Trocou: ${partName}?`,
    desc: `A nova vida útil será calculada a partir do KM Geral: ${formatNumber(total)}. Confirma?`,
    onConfirm: () => {
      appState[`last${capitalize(partKey)}`] = total;
      updateUI();
    },
  });
};

// Área de Ajuste Manual
document.getElementById('toggle-manual').addEventListener('click', () => {
  manualContent.classList.toggle('hidden');
  const icon = document.getElementById('manual-icon');

  if (!manualContent.classList.contains('hidden')) {
    icon.innerText = '▲';
    document.getElementById('manual-oleo').value = appState.lastOleo;
    document.getElementById('manual-filtro-oleo').value =
      appState.lastFiltroOleo;
    document.getElementById('manual-filtro-ar').value = appState.lastFiltroAr;
    document.getElementById('manual-filtro-combustivel').value =
      appState.lastFiltroCombustivel;
    document.getElementById('manual-vela-ignicao').value =
      appState.lastVelaIgnicao;
    document.getElementById('manual-corrente').value = appState.lastCorrente;
  } else {
    icon.innerText = '▼';
  }
});

document.getElementById('btn-save-manual').addEventListener('click', () => {
  appState.lastOleo =
    parseInt(document.getElementById('manual-oleo').value) || 0;
  appState.lastFiltroOleo =
    parseInt(document.getElementById('manual-filtro-oleo').value) || 0;
  appState.lastFiltroAr =
    parseInt(document.getElementById('manual-filtro-ar').value) || 0;
  appState.lastFiltroCombustivel =
    parseInt(document.getElementById('manual-filtro-combustivel').value) || 0;
  appState.lastVelaIgnicao =
    parseInt(document.getElementById('manual-vela-ignicao').value) || 0;
  appState.lastCorrente =
    parseInt(document.getElementById('manual-corrente').value) || 0;

  updateUI();

  const btn = document.getElementById('btn-save-manual');
  btn.innerText = 'Salvo com sucesso!';
  setTimeout(() => {
    btn.innerText = 'Salvar Histórico';
  }, 2000);
});

// Modal Customizado iOS Style
function showModal({ title, desc, onConfirm }) {
  const modal = document.getElementById('custom-modal');
  document.getElementById('modal-title').innerText = title;
  document.getElementById('modal-desc').innerText = desc;

  modal.classList.remove('hidden');

  const btnConfirm = document.getElementById('modal-btn-confirm');
  const btnCancel = document.getElementById('modal-btn-cancel');

  const newConfirm = btnConfirm.cloneNode(true);
  btnConfirm.parentNode.replaceChild(newConfirm, btnConfirm);

  const newCancel = btnCancel.cloneNode(true);
  btnCancel.parentNode.replaceChild(newCancel, btnCancel);

  if (onConfirm) {
    newConfirm.classList.remove('hidden');
    newConfirm.addEventListener('click', () => {
      modal.classList.add('hidden');
      onConfirm();
    });
    newCancel.innerText = 'Cancelar';
  } else {
    newConfirm.classList.add('hidden');
    newCancel.innerText = 'OK';
  }

  newCancel.addEventListener('click', () => {
    modal.classList.add('hidden');
  });
}
