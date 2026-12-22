/**
 * Fairmone interactive demo.
 * All state is fictional, browser-only, and reset when the page is reloaded.
 */

const initialBalance = 1250750.50;
let currentUser;
let transactions;
let chart;

const billerOptions = {
  utility: ['Demo Power', 'Demo Water'],
  telecom: ['Demo Mobile', 'Demo Internet'],
  tv: ['Demo TV'],
  education: ['Demo School'],
  government: ['Demo Agency'],
  other: ['Sample Biller']
};

function resetDemo() {
  currentUser = {
    name: 'Demo Customer',
    account: 'DEMO-0001',
    balance: initialBalance,
    btc_balance: 0
  };
  transactions = [
    { id: 'SAMPLE-001', date: 'Sample', type: 'credit', amount: 150000, narration: 'Sample income' },
    { id: 'SAMPLE-002', date: 'Sample', type: 'debit', amount: 25000, narration: 'Sample utility bill' },
    { id: 'SAMPLE-003', date: 'Sample', type: 'debit', amount: 12500, narration: 'Sample transfer' },
    { id: 'SAMPLE-004', date: 'Sample', type: 'credit', amount: 50000, narration: 'Sample refund' }
  ];
  updateBalances();
  renderTransactions();
}

document.getElementById('demo-start').addEventListener('click', () => {
  resetDemo();
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('user-greeting').textContent = 'Demo session';
  document.getElementById('account-number').textContent = currentUser.account;
  initChart();
});

document.getElementById('logout-btn').addEventListener('click', () => {
  currentUser = null;
  hideAllPanels();
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
});

function updateBalances() {
  document.getElementById('balance').textContent = formatMoney(currentUser.balance);
  document.getElementById('btc-balance').textContent = currentUser.btc_balance.toFixed(8) + ' BTC';
  document.getElementById('income').textContent = formatMoney(320000);
  document.getElementById('spending').textContent = formatMoney(87500);

  const panelBalance = document.getElementById('btc-balance-panel');
  if (panelBalance) panelBalance.textContent = currentUser.btc_balance.toFixed(8);

  const billBalance = document.getElementById('bill-available');
  if (billBalance) billBalance.textContent = formatMoney(currentUser.balance);
}

function formatMoney(amount) {
  return '₦' + Number(amount).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function hideAllPanels() {
  ['deposit-panel', 'transfer-panel', 'btc-panel', 'bills-panel'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
}

function showDeposit() {
  hideAllPanels();
  document.getElementById('deposit-panel').classList.remove('hidden');
}

document.getElementById('deposit-form').addEventListener('submit', event => {
  event.preventDefault();
  const amountUsd = Number(document.getElementById('deposit-amount').value);
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
    alert('Enter a positive sample amount.');
    return;
  }

  currentUser.balance += amountUsd * 1600;
  transactions.unshift({
    id: `SAMPLE-${Date.now()}`,
    date: 'Just now',
    type: 'credit',
    amount: amountUsd * 1600,
    narration: 'Simulated demo funds'
  });
  updateBalances();
  renderTransactions();
  hideAllPanels();
  alert('Sample balance updated in this browser only. No deposit was made.');
});

function showTransfer() {
  hideAllPanels();
  document.getElementById('transfer-panel').classList.remove('hidden');
}

document.getElementById('transfer-form').addEventListener('submit', event => {
  event.preventDefault();
  const recipient = document.getElementById('to-account').value.trim();
  const amount = Number(document.getElementById('amount').value);
  const narration = document.getElementById('narration').value.trim() || 'Sample transfer';

  if (!recipient) {
    alert('Enter a fictional demo recipient label.');
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    alert('Enter a positive sample amount.');
    return;
  }
  if (amount > currentUser.balance) {
    alert('The sample balance is too low for this simulation.');
    return;
  }

  currentUser.balance -= amount;
  transactions.unshift({
    id: `SAMPLE-${Date.now()}`,
    date: 'Just now',
    type: 'debit',
    amount,
    narration: `Simulated transfer to ${recipient}: ${narration}`
  });
  updateBalances();
  renderTransactions();
  hideAllPanels();
  alert('Transfer simulated in this browser only. No money was sent.');
});

function showBitcoin() {
  hideAllPanels();
  document.getElementById('btc-panel').classList.remove('hidden');
  document.getElementById('btc-address').textContent = 'No wallet connected — demo only';
  document.getElementById('btc-balance-panel').textContent = currentUser.btc_balance.toFixed(8);
}

document.getElementById('btc-receive-form').addEventListener('submit', event => {
  event.preventDefault();
  const amount = Number(document.getElementById('btc-amount').value);
  if (!Number.isFinite(amount) || amount <= 0) {
    alert('Enter a positive sample amount.');
    return;
  }

  currentUser.btc_balance += amount;
  updateBalances();
  document.getElementById('btc-balance-panel').textContent = currentUser.btc_balance.toFixed(8);
  alert('Sample BTC balance updated in this browser only. No cryptocurrency was received.');
});

function loadTransactions() {
  renderTransactions();
}

function renderTransactions() {
  const container = document.getElementById('transactions');
  container.replaceChildren();

  if (!transactions || transactions.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'text-slate-400 text-sm';
    empty.textContent = 'No sample activity yet.';
    container.appendChild(empty);
    return;
  }

  transactions.forEach(transaction => {
    const row = document.createElement('div');
    row.className = 'flex justify-between items-center py-3 border-b border-slate-100 last:border-0';

    const details = document.createElement('div');
    const narration = document.createElement('p');
    narration.className = 'font-medium text-sm';
    narration.textContent = transaction.narration;
    const date = document.createElement('p');
    date.className = 'text-xs text-slate-400';
    date.textContent = `${transaction.date} · ${transaction.id}`;
    details.append(narration, date);

    const amount = document.createElement('p');
    amount.className = `text-right font-semibold ${transaction.type === 'credit' ? 'tx-credit' : 'tx-debit'}`;
    amount.textContent = `${transaction.type === 'credit' ? '+' : '-'}${formatMoney(transaction.amount)}`;
    row.append(details, amount);
    container.appendChild(row);
  });
}

function initChart() {
  const canvas = document.getElementById('spendChart');
  const fallback = document.getElementById('chart-fallback');
  if (typeof Chart === 'undefined') {
    canvas.classList.add('hidden');
    fallback.classList.remove('hidden');
    return;
  }

  canvas.classList.remove('hidden');
  fallback.classList.add('hidden');
  if (chart) chart.destroy();
  chart = new Chart(canvas.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: ['Bills', 'Transfers', 'Shopping', 'Food', 'Other (sample)'],
      datasets: [{
        data: [35, 25, 20, 12, 8],
        backgroundColor: ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#94a3b8'],
        borderWidth: 0
      }]
    },
    options: {
      plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } },
      cutout: '65%'
    }
  });
}

document.getElementById('chat-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  if (!message) return;

  appendChat('You', message, false);
  appendChat('Demo helper', getDemoReply(message), true);
  input.value = '';
});

function appendChat(speaker, message, isDemoHelper) {
  const box = document.getElementById('chat-messages');
  const item = document.createElement('div');
  item.className = `rounded-lg p-3 ${isDemoHelper ? 'bg-blue-50' : 'bg-slate-100 ml-8'}`;

  const label = document.createElement('p');
  label.className = `font-medium ${isDemoHelper ? 'text-blue-800' : 'text-slate-700'}`;
  label.textContent = speaker;
  const text = document.createElement('p');
  text.className = 'whitespace-pre-wrap leading-relaxed';
  text.textContent = message;
  item.append(label, text);
  box.appendChild(item);
  box.scrollTop = box.scrollHeight;
}

function getDemoReply(message) {
  const normalized = message.toLowerCase();
  if (normalized.includes('balance')) {
    return `The fictional sample balance is ${formatMoney(currentUser.balance)}. It is not a real account balance.`;
  }
  if (normalized.includes('bitcoin') || normalized.includes('btc')) {
    return 'No wallet is connected. The Bitcoin panel only changes a sample number in this browser; it cannot send or receive cryptocurrency.';
  }
  if (normalized.includes('transfer') || normalized.includes('bill') || normalized.includes('payment')) {
    return 'Transfer and bill actions only update fictional sample data in this browser. No payment is sent.';
  }
  if (normalized.includes('deposit')) {
    return 'Add Demo Funds only changes the sample balance on this page. No deposit or payment is made.';
  }
  return 'This is an interface demo. Use fictional details only; it sends no banking or wallet requests.';
}

function showPayBills() {
  hideAllPanels();
  document.getElementById('bills-panel').classList.remove('hidden');
  document.getElementById('bills-step-1').classList.remove('hidden');
  document.getElementById('bills-step-2').classList.add('hidden');
  document.getElementById('bill-from-account').textContent = currentUser.account;
  document.getElementById('bill-available').textContent = formatMoney(currentUser.balance);
}

function selectBillerCategory(category) {
  const options = billerOptions[category];
  if (!options) {
    alert('Select a valid demo category.');
    return;
  }

  const select = document.getElementById('biller');
  select.replaceChildren();
  options.forEach(name => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });
  document.getElementById('bills-step-1').classList.add('hidden');
  document.getElementById('bills-step-2').classList.remove('hidden');
}

function billsBackToCategories() {
  document.getElementById('bills-step-1').classList.remove('hidden');
  document.getElementById('bills-step-2').classList.add('hidden');
}

document.getElementById('bills-form').addEventListener('submit', event => {
  event.preventDefault();
  const biller = document.getElementById('biller').value;
  const amount = Number(document.getElementById('bill-amount').value);
  if (!Number.isFinite(amount) || amount <= 0) {
    alert('Enter a positive sample amount.');
    return;
  }
  if (amount > currentUser.balance) {
    alert('The sample balance is too low for this simulation.');
    return;
  }

  currentUser.balance -= amount;
  transactions.unshift({
    id: `SAMPLE-${Date.now()}`,
    date: 'Just now',
    type: 'debit',
    amount,
    narration: `Simulated bill payment: ${biller}`
  });
  updateBalances();
  renderTransactions();
  hideAllPanels();
  alert('Bill payment simulated in this browser only. No bill was paid.');
});

function toggleAI() {
  document.getElementById('ai-panel').scrollIntoView({ behavior: 'smooth' });
}
