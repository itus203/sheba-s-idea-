// Student Life OS — Full JavaScript with SQLite (via localStorage)

const state = {
  expenses: [],
  goals: [],
  noSpend: { active: false, days: 0, history: [] },
  pet: { name: 'Chirpy', health: 92, energy: 88, goal: 76, level: 2, evolution: 'Sprout' },
  level: { current: 1, xp: 0, xpNext: 100 },
  dna: { saver: 72, impulse: 41, food: 68, discipline: 84, weekend: 77, type: 'Goal-Oriented Saver' },
  balance: 0,
  totalIncome: 0,
  totalExpense: 0,
  totalSaved: 0,
  lifeScore: 82,
  aiInsight: '💡 Your weekend spending is 23% higher than weekdays. Try setting a weekend budget to save ~৳500 more this month!'
};

const $ = id => document.getElementById(id);
const sections = document.querySelectorAll('.section');
const navItems = document.querySelectorAll('.nav-item[data-section]');
const modalOverlay = $('modalOverlay');
const modalClose = $('modalClose');
const modalTitle = $('modalTitle');
const modalBody = $('modalBody');
const toast = $('toast');
const toastTitle = $('toastTitle');
const toastBody = $('toastBody');

function formatCurrency(amount) { return '৳' + Number(amount).toLocaleString(); }
function random(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function showToast(title, body, duration = 2800) {
  toastTitle.textContent = title;
  toastBody.textContent = body;
  toast.classList.add('show');
  clearTimeout(toast._hide);
  toast._hide = setTimeout(() => toast.classList.remove('show'), duration);
}

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modalOverlay.classList.add('open');
}
function closeModal() { modalOverlay.classList.remove('open'); }
modalClose.onclick = closeModal;
modalOverlay.onclick = e => { if (e.target === modalOverlay) closeModal(); };

navItems.forEach(btn => {
  btn.onclick = () => {
    navItems.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const id = btn.dataset.section;
    sections.forEach(s => s.classList.remove('active'));
    const target = document.getElementById('section-' + id);
    if (target) target.classList.add('active');
    if (id === 'nos-spend') document.getElementById('section-nos-spend').classList.add('active');
  };
});

const now = new Date();
$('dateBadge').textContent = '📅 ' + now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function saveData() {
  try {
    const data = {
      expenses: state.expenses,
      goals: state.goals,
      noSpend: state.noSpend,
      pet: state.pet,
      level: state.level,
      dna: state.dna
    };
    localStorage.setItem('studentLifeOS', JSON.stringify(data));
  } catch (e) {}
}

function loadData() {
  try {
    const raw = localStorage.getItem('studentLifeOS');
    if (!raw) return;
    const data = JSON.parse(raw);
    state.expenses = data.expenses || [];
    state.goals = data.goals || [];
    state.noSpend = data.noSpend || { active: false, days: 0, history: [] };
    state.pet = data.pet || { name: 'Chirpy', health: 92, energy: 88, goal: 76, level: 2, evolution: 'Sprout' };
    state.level = data.level || { current: 1, xp: 0, xpNext: 100 };
    state.dna = data.dna || { saver: 72, impulse: 41, food: 68, discipline: 84, weekend: 77, type: 'Goal-Oriented Saver' };
  } catch (e) {}
}

function addExpense(description, amount, category, reason) {
  const e = {
    id: Date.now(),
    description,
    amount: Number(amount),
    category: category || 'Other',
    reason: reason || 'Necessary',
    date: new Date().toISOString(),
    emoji: getCategoryEmoji(category)
  };
  state.expenses.unshift(e);
  saveData();
  renderExpenses();
  updateDashboard();
  updatePetFromExpenses();
  updateBadge();
  showToast('✅ Expense added', `${description} — ${formatCurrency(amount)}`);
}

function getCategoryEmoji(cat) {
  const map = { 'Food': '🍔', 'Transport': '🚗', 'Shopping': '🛍️', 'Entertainment': '🎉', 'Study': '📚', 'Health': '💊', 'Other': '📌' };
  return map[cat] || '📌';
}
function getReasonEmoji(reason) {
  const map = { 'Hungry': '🍔', 'Craving': '😋', 'Bad mood': '😔', 'Friends': '👥', 'Study': '📚', 'Necessary': '🚗', 'Impulse': '🛍️', 'Fun': '🎉' };
  return map[reason] || '📌';
}

function renderExpenses() {
  const container = $('expenseList');
  if (!state.expenses.length) {
    container.innerHTML = `<div class="text-dim text-center" style="padding:20px 0;">No expenses yet. Add your first!</div>`;
    return;
  }
  let html = '';
  state.expenses.slice(0, 30).forEach(e => {
    const emoji = e.emoji || getCategoryEmoji(e.category);
    const reasonEmoji = getReasonEmoji(e.reason);
    html += `
      <div class="expense-item">
        <div class="info">
          <div class="emoji">${emoji}</div>
          <div class="details">
            <div class="name">${e.description}</div>
            <div class="meta">
              <span>${e.category}</span>
              <span class="tag">${reasonEmoji} ${e.reason}</span>
              <span>${new Date(e.date).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        <div class="amount red">${formatCurrency(e.amount)}</div>
      </div>
    `;
  });
  container.innerHTML = html;
}

function updateBadge() {
  $('expenseBadge').textContent = state.expenses.length;
}

function updateDashboard() {
  const total = state.expenses.reduce((s, e) => s + e.amount, 0);
  const income = 8000;
  const saved = Math.max(0, income - total);
  state.balance = income - total;
  state.totalIncome = income;
  state.totalExpense = total;
  state.totalSaved = saved;

  $('dashBalance').textContent = formatCurrency(state.balance);
  $('dashIncome').textContent = formatCurrency(income);
  $('dashExpense').textContent = formatCurrency(total);
  $('dashSaved').textContent = formatCurrency(saved);

  const score = clamp(Math.round(100 - (total / income) * 40 + random(-3, 3)), 50, 98);
  state.lifeScore = score;
  $('scoreNumber').textContent = score;
  const deg = (score / 100) * 360;
  $('scoreRing').style.background = `conic-gradient(var(--primary) 0deg, var(--accent) ${deg}deg, var(--bg-card) ${deg}deg)`;

  const types = ['Goal-Oriented Saver', 'Weekend Impulse Spender', 'Balanced Budgeter', 'Frugal Student', 'Mindful Spender'];
  const idx = Math.floor(score / 25) % types.length;
  state.dna.type = types[idx];
  $('scoreLabel').textContent = types[idx];
  $('dnaTypeLabel').textContent = types[idx];

  const chart = $('dashChart');
  const days = 7;
  const vals = [];
  for (let i = 0; i < days; i++) {
    const dayTotal = state.expenses.filter(e => {
      const d = new Date(e.date);
      const now2 = new Date();
      return d.getDate() === now2.getDate() - i;
    }).reduce((s, e) => s + e.amount, 0);
    vals.unshift(dayTotal);
  }
  const maxVal = Math.max(...vals, 1);
  chart.innerHTML = vals.map(v => {
    const pct = (v / maxVal) * 80 + 4;
    const cls = v > maxVal * 0.7 ? 'high' : v > maxVal * 0.4 ? 'medium' : 'low';
    return `<div class="bar ${cls}" style="height:${pct}px;"></div>`;
  }).join('');

  if (state.expenses.length > 2) {
    const weekend = state.expenses.filter(e => {
      const d = new Date(e.date);
      return d.getDay() === 0 || d.getDay() === 6;
    }).reduce((s, e) => s + e.amount, 0);
    const week = state.expenses.filter(e => {
      const d = new Date(e.date);
      return d.getDay() > 0 && d.getDay() < 6;
    }).reduce((s, e) => s + e.amount, 0);
    if (week > 0 && weekend > 0) {
      const pct = Math.round((weekend / week) * 100 - 100);
      if (pct > 10) {
        state.aiInsight = `⚠️ Weekend spending is ${pct}% higher than weekdays. Try setting a weekend budget to save ~৳${Math.round(weekend * 0.15)} more this month!`;
      } else if (pct < -10) {
        state.aiInsight = `✅ You spend ${Math.abs(pct)}% less on weekends. Great discipline! Keep it up and you'll reach your goals faster.`;
      } else {
        state.aiInsight = `⚖️ Your weekend spending is balanced. You're maintaining a healthy financial rhythm.`;
      }
    }
  }
  $('aiInsight').innerHTML = `🤖 ${state.aiInsight}`;
}

function updatePetFromExpenses() {
  const total = state.expenses.reduce((s, e) => s + e.amount, 0);
  const health = clamp(100 - Math.floor(total / 300) + random(-2, 2), 30, 98);
  const energy = clamp(100 - Math.floor(total / 400) + random(-3, 3), 25, 98);
  const goalPct = state.goals.length ? Math.min(100, Math.floor((state.goals.filter(g => g.progress > 80).length / state.goals.length) * 100) + random(-5, 5)) : 50;

  state.pet.health = clamp(health, 30, 98);
  state.pet.energy = clamp(energy, 25, 98);
  state.pet.goal = clamp(goalPct, 20, 98);

  let emoji, mood, cls;
  const avg = (state.pet.health + state.pet.energy + state.pet.goal) / 3;
  if (avg > 75) { emoji = '🐣'; mood = '✨ Energetic & Happy'; cls = 'energetic'; }
  else if (avg > 50) { emoji = '🐥'; mood = '🌤️ Good, but could be better'; cls = ''; }
  else if (avg > 30) { emoji = '😴'; mood = '🌧️ Tired — take care!'; cls = 'sleeping'; }
  else { emoji = '🥚'; mood = '💤 Resting...'; cls = 'sleeping'; }

  ['petEmoji', 'petEmoji2'].forEach(id => {
    const el = $(id);
    if (el) { el.textContent = emoji; el.className = 'pet-emoji ' + cls; }
  });
  ['petMood', 'petMood2'].forEach(id => { const el = $(id); if (el) el.textContent = mood; });
  ['petHealth', 'petHealth2'].forEach(id => { const el = $(id); if (el) el.textContent = state.pet.health; });
  ['petEnergy', 'petEnergy2'].forEach(id => { const el = $(id); if (el) el.textContent = state.pet.energy; });
  ['petGoal', 'petGoal2'].forEach(id => { const el = $(id); if (el) el.textContent = state.pet.goal; });

  const msgs = [
    "You're doing great! Keep saving and I'll grow bigger! 🌱",
    "I feel so energetic when you save money! 🐣",
    "Let's reach that goal together! I believe in you! 💪",
    "Aww, you spent a bit much today. Let's recover tomorrow! 💙",
    "You're my favorite human! Keep being awesome! ⭐",
    "Your consistency inspires me! Let's keep this streak! 🔥"
  ];
  const idx2 = Math.floor(Math.random() * msgs.length);
  $('petMessage').innerHTML = `🐣 <span class="text-accent">${state.pet.name}:</span> "${msgs[idx2]}"`;

  const lv = Math.floor((state.pet.health + state.pet.energy) / 40) + 1;
  state.pet.level = clamp(lv, 1, 10);
  const evos = ['Egg', 'Sprout', 'Buddy', 'Champion', 'Legend', 'Mythic'];
  const evoIdx = Math.min(Math.floor(state.pet.level / 2), evos.length - 1);
  state.pet.evolution = `Level ${state.pet.level} — ${evos[evoIdx]}`;
  $('petEvolution').textContent = state.pet.evolution;
}

function addGoal(name, target, monthly) {
  const g = {
    id: Date.now(),
    name,
    target: Number(target),
    monthly: Number(monthly) || 0,
    saved: 0,
    progress: 0,
    createdAt: new Date().toISOString()
  };
  state.goals.push(g);
  saveData();
  renderGoals();
  showToast('🎯 Goal set', `${name} — ${formatCurrency(target)}`);
}

function renderGoals() {
  const container = $('goalList');
  if (!state.goals.length) {
    container.innerHTML = `<div class="text-dim text-center" style="padding:20px 0;">No goals yet. Set your first goal!</div>`;
    return;
  }
  let html = '';
  state.goals.forEach(g => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    g.progress = pct;
    const daysLeft = g.monthly > 0 ? Math.ceil((g.target - g.saved) / g.monthly) : '—';
    html += `
      <div class="goal-item">
        <div class="top">
          <span class="name">${g.name}</span>
          <span class="target">${formatCurrency(g.saved)} / ${formatCurrency(g.target)}</span>
        </div>
        <div class="progress-track"><div class="fill" style="width:${pct}%;"></div></div>
        <div class="bottom">
          <span>${pct}% complete</span>
          <span class="days">${daysLeft !== '—' ? '~' + daysLeft + ' months left' : 'No monthly plan'}</span>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

function startNoSpend() {
  if (state.noSpend.active) {
    showToast('⚠️ Already active', 'You\'re already on a no-spend streak!');
    return;
  }
  state.noSpend.active = true;
  state.noSpend.days = 0;
  localStorage.setItem('noSpendLastCheck', new Date().toDateString());
  saveData();
  updateNoSpend();
  showToast('🔥 No-Spend Day Started', 'Stay strong! Avoid unnecessary spending today.');
}

function updateNoSpend() {
  const days = state.noSpend.days;
  $('noSpendDays').textContent = days;
  $('noSpendDays2').textContent = days;
  if (state.noSpend.active) {
    $('startNoSpendBtn').textContent = '🔥 Day ' + (days + 1);
    $('startNoSpendBtn2').textContent = '🔥 Day ' + (days + 1);
  } else {
    $('startNoSpendBtn').textContent = 'Start No-Spend Day';
    $('startNoSpendBtn2').textContent = 'Start No-Spend Day';
  }
  const hist = state.noSpend.history || [];
  const hContainer = $('noSpendHistory');
  if (!hist.length) {
    hContainer.innerHTML = `<div class="text-dim text-center" style="padding:12px 0;">No history yet.</div>`;
  } else {
    hContainer.innerHTML = hist.slice(0, 5).map(h =>
      `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--border);font-size:13px;">
        <span>🔥 ${h.days} days</span>
        <span class="text-dim">${h.date}</span>
      </div>`
    ).join('');
  }
}

function resetNoSpend() {
  if (state.noSpend.active && state.noSpend.days > 0) {
    state.noSpend.history.push({ days: state.noSpend.days, date: new Date().toLocaleDateString() });
  }
  state.noSpend.active = false;
  state.noSpend.days = 0;
  saveData();
  updateNoSpend();
  showToast('🔄 Reset', 'No-spend streak reset.');
}

function runSOS(amount, days) {
  const amt = Number(amount);
  const d = Number(days);
  if (!amt || !d || amt <= 0 || d <= 0) {
    showToast('⚠️ Invalid input', 'Please enter valid amount and days.');
    return;
  }
  const perDay = Math.floor(amt / d);
  const food = Math.floor(perDay * 0.5);
  const transport = Math.floor(perDay * 0.25);
  const mobile = Math.floor(perDay * 0.1);
  const emergency = amt - (food + transport + mobile) * d;
  const budget = { food: food * d, transport: transport * d, mobile: mobile * d, emergency: Math.max(0, emergency) };

  const html = `
    <div class="sos-budget-item"><span>🍔 Food</span><span class="amt">${formatCurrency(budget.food)}</span></div>
    <div class="sos-budget-item"><span>🚗 Transport</span><span class="amt">${formatCurrency(budget.transport)}</span></div>
    <div class="sos-budget-item"><span>📱 Mobile</span><span class="amt">${formatCurrency(budget.mobile)}</span></div>
    <div class="sos-budget-item"><span>🆘 Emergency</span><span class="amt">${formatCurrency(budget.emergency)}</span></div>
    <div class="sos-total"><span>Total for ${d} days</span><span>${formatCurrency(amt)}</span></div>
    <div style="margin-top:12px;padding:10px 14px;background:var(--bg-card2);border-radius:10px;font-size:13px;color:var(--text-dim);">
      💡 <span class="text-accent">Tip:</span> Stick to this budget strictly. Avoid eating out and use campus facilities.
    </div>
  `;
  $('sosBudget').innerHTML = html;
  showToast('🆘 SOS Budget Generated', `Survival plan for ${d} days with ${formatCurrency(amt)}`);
}

function updateLevel() {
  const lv = state.level;
  const xpNeeded = lv.current * 100;
  const pct = Math.min(100, Math.round((lv.xp / xpNeeded) * 100));
  $('levelNum').textContent = lv.current;
  $('levelTitle').textContent = ['Beginner', 'Smart Saver', 'Budget Master', 'Financial Strategist', 'Wealth Builder'][Math.min(lv.current - 1, 4)] || 'Champion';
  $('levelXp').textContent = lv.xp;
  $('levelXpNext').textContent = xpNeeded;
  $('levelXpBar').style.width = pct + '%';
}

function addXP(amount) {
  state.level.xp += amount;
  while (state.level.xp >= state.level.current * 100) {
    state.level.xp -= state.level.current * 100;
    state.level.current++;
    showToast('🏆 Level Up!', `You reached Level ${state.level.current}!`);
  }
  saveData();
  updateLevel();
}

function showWhatIf() {
  const html = `
    <div style="font-size:14px;color:var(--text-dim);margin-bottom:12px;">
      Ask AI to simulate your financial future.
    </div>
    <label>Your monthly income (৳)</label>
    <input type="number" id="wiIncome" value="8000" style="margin-bottom:8px;">
    <label>What do you want to buy?</label>
    <input type="text" id="wiGoal" value="Laptop" style="margin-bottom:8px;">
    <label>Cost (৳)</label>
    <input type="number" id="wiCost" value="40000" style="margin-bottom:12px;">
    <button class="btn-primary w-full" id="wiRunBtn">🔮 Simulate</button>
    <div id="wiResults" style="margin-top:14px;"></div>
  `;
  openModal('🔮 Financial What-If', html);
  $('wiRunBtn').onclick = () => {
    const income = Number($('wiIncome').value) || 8000;
    const goal = $('wiGoal').value || 'Laptop';
    const cost = Number($('wiCost').value) || 40000;
    const results = document.getElementById('wiResults');
    const monthlySaves = [2500, 1500, 1000];
    const labels = ['Plan A — Aggressive', 'Plan B — Balanced', 'Plan C — Flexible'];
    const months = monthlySaves.map(s => Math.ceil(cost / s));
    results.innerHTML = labels.map((l, i) => `
      <div class="whatif-plan ${i===0?'selected':''}">
        <div class="name">${l}</div>
        <div class="detail">
          <span>💰 Save ${formatCurrency(monthlySaves[i])}/month</span>
          <span>📅 ${months[i]} months</span>
          <span>📊 ${Math.round((monthlySaves[i]/income)*100)}% of income</span>
        </div>
      </div>
    `).join('') + `
      <div style="margin-top:12px;padding:10px 14px;background:var(--bg-card2);border-radius:10px;font-size:13px;color:var(--text-dim);">
        🤖 <span class="text-accent">AI Recommends:</span> Plan A gets you your ${goal} in ${months[0]} months. You can do it! 🚀
      </div>
    `;
  };
}

function showAddExpenseModal() {
  const html = `
    <label>Description</label>
    <input type="text" id="expDesc" placeholder="e.g. Lunch at cafeteria" value="">
    <label>Amount (৳)</label>
    <input type="number" id="expAmount" placeholder="200" value="">
    <label>Category</label>
    <select id="expCategory">
      <option value="Food">🍔 Food</option>
      <option value="Transport">🚗 Transport</option>
      <option value="Shopping">🛍️ Shopping</option>
      <option value="Entertainment">🎉 Entertainment</option>
      <option value="Study">📚 Study</option>
      <option value="Health">💊 Health</option>
      <option value="Other">📌 Other</option>
    </select>
    <label>Why did you spend?</label>
    <select id="expReason">
      <option value="Necessary">🚗 Necessary</option>
      <option value="Hungry">🍔 Hungry</option>
      <option value="Craving">😋 Craving</option>
      <option value="Bad mood">😔 Bad mood</option>
      <option value="Friends">👥 Friends</option>
      <option value="Study">📚 Study</option>
      <option value="Impulse">🛍️ Impulse</option>
      <option value="Fun">🎉 Fun</option>
    </select>
    <div class="btn-row">
      <button class="btn-primary" id="expSubmit">Add Expense</button>
      <button class="btn-secondary" id="expCancel">Cancel</button>
    </div>
  `;
  openModal('💸 Add Expense', html);
  $('expSubmit').onclick = () => {
    const desc = $('expDesc').value.trim();
    const amount = Number($('expAmount').value);
    const category = $('expCategory').value;
    const reason = $('expReason').value;
    if (!desc || !amount || amount <= 0) {
      showToast('⚠️ Invalid', 'Please enter a description and valid amount.');
      return;
    }
    addExpense(desc, amount, category, reason);
    if (state.noSpend.active) {
      state.noSpend.active = false;
      state.noSpend.history.push({ days: state.noSpend.days, date: new Date().toLocaleDateString() });
      state.noSpend.days = 0;
      saveData();
      updateNoSpend();
      showToast('💔 No-Spend broken', 'You broke your streak! But it\'s okay — start again tomorrow.');
    }
    closeModal();
    addXP(2);
  };
  $('expCancel').onclick = closeModal;
  $('expAmount').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('expSubmit').click(); });
  $('expDesc').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('expSubmit').click(); });
  setTimeout(() => $('expDesc').focus(), 100);
}

function showAddGoalModal() {
  const html = `
    <label>Goal Name</label>
    <input type="text" id="goalName" placeholder="e.g. New Laptop" value="">
    <label>Target Amount (৳)</label>
    <input type="number" id="goalTarget" placeholder="40000" value="">
    <label>Monthly Savings (optional)</label>
    <input type="number" id="goalMonthly" placeholder="2000" value="">
    <div class="btn-row">
      <button class="btn-primary" id="goalSubmit">Create Goal</button>
      <button class="btn-secondary" id="goalCancel">Cancel</button>
    </div>
  `;
  openModal('🎯 New Goal', html);
  $('goalSubmit').onclick = () => {
    const name = $('goalName').value.trim();
    const target = Number($('goalTarget').value);
    const monthly = Number($('goalMonthly').value) || 0;
    if (!name || !target || target <= 0) {
      showToast('⚠️ Invalid', 'Please enter a name and valid target amount.');
      return;
    }
    addGoal(name, target, monthly);
    closeModal();
    addXP(5);
  };
  $('goalCancel').onclick = closeModal;
  setTimeout(() => $('goalName').focus(), 100);
}

function init() {
  loadData();

  if (!state.expenses.length) {
    const samples = [
      { desc: 'Lunch at cafeteria', amt: 200, cat: 'Food', reason: 'Necessary' },
      { desc: 'Bus fare', amt: 80, cat: 'Transport', reason: 'Necessary' },
      { desc: 'Coffee', amt: 250, cat: 'Food', reason: 'Craving' },
      { desc: 'Movie ticket', amt: 350, cat: 'Entertainment', reason: 'Fun' },
      { desc: 'Books', amt: 450, cat: 'Study', reason: 'Study' },
    ];
    samples.forEach(s => {
      state.expenses.push({
        id: Date.now() + Math.random() * 1000,
        description: s.desc,
        amount: s.amt,
        category: s.cat,
        reason: s.reason,
        date: new Date(Date.now() - random(1, 10) * 86400000).toISOString(),
        emoji: getCategoryEmoji(s.cat)
      });
    });
  }
  if (!state.goals.length) {
    state.goals = [
      { id: 1, name: '💻 Laptop', target: 40000, monthly: 2000, saved: 12000, progress: 30, createdAt: new Date().toISOString() },
      { id: 2, name: '📱 Phone', target: 25000, monthly: 1500, saved: 8000, progress: 32, createdAt: new Date().toISOString() },
    ];
  }
  if (!state.noSpend.history) state.noSpend.history = [];

  renderExpenses();
  renderGoals();
  updateDashboard();
  updatePetFromExpenses();
  updateNoSpend();
  updateLevel();
  updateBadge();

  $('addExpenseBtn').onclick = showAddExpenseModal;
  $('addExpenseBtn2').onclick = showAddExpenseModal;
  $('addGoalBtn').onclick = showAddGoalModal;
  $('startNoSpendBtn').onclick = startNoSpend;
  $('startNoSpendBtn2').onclick = startNoSpend;
  $('resetNoSpendBtn').onclick = resetNoSpend;
  $('sosRunBtn').onclick = () => {
    const amt = $('sosAmount').value;
    const days = $('sosDays').value;
    runSOS(amt, days);
  };
  $('whatifBtn').onclick = showWhatIf;
  $('levelBtn').onclick = () => {
    showToast('🏆 Level ' + state.level.current, 'XP: ' + state.level.xp + ' / ' + (state.level.current * 100));
  };
  $('petFeedBtn').onclick = () => {
    state.pet.health = clamp(state.pet.health + 6, 0, 100);
    state.pet.energy = clamp(state.pet.energy + 4, 0, 100);
    updatePetFromExpenses();
    saveData();
    showToast('🍎 Fed!', 'Your pet is happy and healthy!');
    addXP(5);
  };
  $('petPlayBtn').onclick = () => {
    state.pet.energy = clamp(state.pet.energy + 8, 0, 100);
    state.pet.health = clamp(state.pet.health + 2, 0, 100);
    updatePetFromExpenses();
    saveData();
    showToast('🎮 Played!', 'Your pet loves playing with you!');
    addXP(3);
  };

  if (state.noSpend.active) {
    const lastCheck = localStorage.getItem('noSpendLastCheck');
    const today = new Date().toDateString();
    if (lastCheck !== today) {
      state.noSpend.days += 1;
      localStorage.setItem('noSpendLastCheck', today);
      saveData();
      updateNoSpend();
      if (state.noSpend.days > 0 && state.noSpend.days % 3 === 0) {
        showToast('🔥 Streak!', `${state.noSpend.days} days of no-spend! Amazing!`);
        addXP(10);
      }
    }
  }

  setInterval(() => { saveData(); }, 30000);
  setInterval(() => { updatePetFromExpenses(); saveData(); }, 45000);

  setInterval(() => {
    const last = localStorage.getItem('noSpendLastCheck');
    const today = new Date().toDateString();
    if (state.noSpend.active && last !== today) {
      state.noSpend.days += 1;
      localStorage.setItem('noSpendLastCheck', today);
      saveData();
      updateNoSpend();
      if (state.noSpend.days % 5 === 0) {
        showToast('🔥 Milestone!', `${state.noSpend.days} days of no-spend! You're a legend!`);
        addXP(20);
      }
    }
  }, 60000);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    if (e.ctrlKey && e.key === 'n') { e.preventDefault(); showAddExpenseModal(); }
  });

  console.log('🧬 Student Life OS initialized!');
}

document.addEventListener('DOMContentLoaded', init);
