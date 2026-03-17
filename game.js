// ─── ASCII Cookie Clicker — Game Logic ──────────────────────────────────────

// ─── State ───────────────────────────────────────────────────────────────────
const state = {
  cookies: 0,
  totalCookies: 0,
  cookiesPerClick: 1,
  cookiesPerSecond: 0,
  buildings: {},   // id -> count
  upgrades: {},    // id -> purchased (bool)
};

// ─── Buildings Definition ─────────────────────────────────────────────────────
const BUILDINGS = [
  {
    id: 'cursor',
    name: 'Auto Cursor',
    icon: '>_',
    desc: 'An ASCII cursor clicks for you.',
    baseCost: 15,
    baseCps: 0.1,
  },
  {
    id: 'grandma',
    name: 'ASCII Grandma',
    icon: ':)',
    desc: 'A kindly old terminal baking cookies.',
    baseCost: 100,
    baseCps: 0.5,
  },
  {
    id: 'farm',
    name: 'Cookie Farm',
    icon: '##',
    desc: 'Rows of # symbols growing dough.',
    baseCost: 1100,
    baseCps: 4,
  },
  {
    id: 'mine',
    name: 'Cookie Mine',
    icon: '/\\',
    desc: 'Chips of compressed cookie ore.',
    baseCost: 12000,
    baseCps: 10,
  },
  {
    id: 'factory',
    name: 'Cookie Factory',
    icon: '[|]',
    desc: 'A factory of pipes & brackets.',
    baseCost: 130000,
    baseCps: 40,
  },
  {
    id: 'bank',
    name: 'Cookie Bank',
    icon: '[$]',
    desc: 'Generates cookies via interest.',
    baseCost: 1400000,
    baseCps: 100,
  },
  {
    id: 'portal',
    name: 'Dough Portal',
    icon: '(0)',
    desc: 'Opens a rift to the Cookie Dimension.',
    baseCost: 20000000,
    baseCps: 400,
  },
];

// ─── Upgrades Definition ──────────────────────────────────────────────────────
const UPGRADES = [
  {
    id: 'better_cursor',
    name: 'Sharper Cursor',
    icon: '>>',
    desc: 'Doubles cookies per click.',
    cost: 100,
    requires: () => state.buildings['cursor'] >= 1,
    apply: () => { state.cookiesPerClick *= 2; },
  },
  {
    id: 'grandma_recipe',
    name: "Grandma's Recipe",
    icon: ':D',
    desc: 'Grandmas are twice as productive.',
    cost: 500,
    requires: () => state.buildings['grandma'] >= 1,
    apply: () => applyBuildingMultiplier('grandma', 2),
  },
  {
    id: 'golden_soil',
    name: 'Golden Soil',
    icon: ':*',
    desc: 'Farms produce twice as many cookies.',
    cost: 10000,
    requires: () => state.buildings['farm'] >= 5,
    apply: () => applyBuildingMultiplier('farm', 2),
  },
  {
    id: 'deep_veins',
    name: 'Deep Veins',
    icon: '\\/\\/',
    desc: 'Mines yield twice the cookie ore.',
    cost: 100000,
    requires: () => state.buildings['mine'] >= 5,
    apply: () => applyBuildingMultiplier('mine', 2),
  },
  {
    id: 'assembly_line',
    name: 'Assembly Line',
    icon: '==>',
    desc: 'Factories run at double efficiency.',
    cost: 1000000,
    requires: () => state.buildings['factory'] >= 5,
    apply: () => applyBuildingMultiplier('factory', 2),
  },
  {
    id: 'click_frenzy',
    name: 'Click Frenzy',
    icon: '!!!',
    desc: 'Clicking gives +5 cookies per click.',
    cost: 50000,
    requires: () => state.totalCookies >= 50000,
    apply: () => { state.cookiesPerClick += 5; },
  },
];

// ─── Multipliers per building (applied on top of baseCps) ────────────────────
const buildingMultipliers = {};

function applyBuildingMultiplier(id, factor) {
  buildingMultipliers[id] = (buildingMultipliers[id] || 1) * factor;
  recalcCps();
}

function recalcCps() {
  let total = 0;
  for (const b of BUILDINGS) {
    const count = state.buildings[b.id] || 0;
    const mult  = buildingMultipliers[b.id] || 1;
    total += b.baseCps * count * mult;
  }
  state.cookiesPerSecond = total;
  document.getElementById('cps').textContent = formatNum(total);
}

function buildingCost(building) {
  const count = state.buildings[building.id] || 0;
  return Math.ceil(building.baseCost * Math.pow(1.15, count));
}

// ─── Number Formatting ────────────────────────────────────────────────────────
function formatNum(n) {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + ' trillion';
  if (n >= 1e9)  return (n / 1e9).toFixed(2) + ' billion';
  if (n >= 1e6)  return (n / 1e6).toFixed(2) + ' million';
  if (n >= 1e3)  return (n / 1e3).toFixed(1) + 'k';
  return Math.floor(n).toString();
}

// ─── DOM Helpers ──────────────────────────────────────────────────────────────
function updateCounter() {
  document.getElementById('cookie-count').textContent = formatNum(state.cookies);
}

// ─── Log ──────────────────────────────────────────────────────────────────────
const LOG_MAX = 30;
const logEntries = document.getElementById('log-entries');

function log(msg) {
  const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
  const div = document.createElement('div');
  div.className = 'log-entry new';
  div.textContent = `[${time}] ${msg}`;
  logEntries.prepend(div);
  setTimeout(() => div.classList.remove('new'), 2000);
  // trim old entries
  while (logEntries.children.length > LOG_MAX) {
    logEntries.removeChild(logEntries.lastChild);
  }
}

// ─── Click Feedback ───────────────────────────────────────────────────────────
const feedbackEl = document.getElementById('click-feedback');

function spawnFloat(x, y, text) {
  const el = document.createElement('div');
  el.className = 'float-text';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top  = `${y}px`;
  feedbackEl.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
}

// ─── Cookie Click Handler ─────────────────────────────────────────────────────
const cookieEl = document.getElementById('cookie-art');

cookieEl.addEventListener('click', (e) => {
  state.cookies += state.cookiesPerClick;
  state.totalCookies += state.cookiesPerClick;
  updateCounter();
  checkUpgradesAvailability();

  // visual flash
  cookieEl.classList.add('clicked');
  setTimeout(() => cookieEl.classList.remove('clicked'), 80);

  // floating +N
  const rect = cookieEl.getBoundingClientRect();
  const wrapRect = feedbackEl.getBoundingClientRect();
  const rx = e.clientX - wrapRect.left;
  const ry = e.clientY - wrapRect.top;
  spawnFloat(rx - 10, ry - 10, `+${state.cookiesPerClick}`);
});

// ─── Shop Rendering ───────────────────────────────────────────────────────────
const buildingsListEl = document.getElementById('buildings-list');
const upgradesListEl  = document.getElementById('upgrades-list');

function renderBuildings() {
  buildingsListEl.innerHTML = '';
  for (const b of BUILDINGS) {
    const count = state.buildings[b.id] || 0;
    const cost  = buildingCost(b);
    const canAfford = state.cookies >= cost;

    const div = document.createElement('div');
    div.className = `building-item ${canAfford ? 'affordable' : 'unaffordable'}`;
    div.innerHTML = `
      <div class="item-icon">${b.icon}</div>
      <div class="item-info">
        <div class="item-name">${b.name}</div>
        <div class="item-desc">${b.desc}</div>
      </div>
      <div class="item-cost">${formatNum(cost)} c</div>
      <div class="item-count">${count}</div>
    `;

    if (canAfford) {
      div.addEventListener('click', () => buyBuilding(b));
    }

    buildingsListEl.appendChild(div);
  }
}

function renderUpgrades() {
  upgradesListEl.innerHTML = '';
  for (const u of UPGRADES) {
    if (state.upgrades[u.id]) continue;        // already bought — hide
    if (!u.requires()) continue;               // requirements not met — hide

    const canAfford = state.cookies >= u.cost;
    const div = document.createElement('div');
    div.className = `upgrade-item ${canAfford ? 'affordable' : 'unaffordable'}`;
    div.innerHTML = `
      <div class="item-icon">${u.icon}</div>
      <div class="item-info">
        <div class="item-name">${u.name}</div>
        <div class="item-desc">${u.desc}</div>
      </div>
      <div class="item-cost">${formatNum(u.cost)} c</div>
    `;

    if (canAfford) {
      div.addEventListener('click', () => buyUpgrade(u));
    }

    upgradesListEl.appendChild(div);
  }
}

function renderShop() {
  renderBuildings();
  renderUpgrades();
}

// ─── Purchasing ───────────────────────────────────────────────────────────────
function buyBuilding(b) {
  const cost = buildingCost(b);
  if (state.cookies < cost) return;
  state.cookies -= cost;
  state.buildings[b.id] = (state.buildings[b.id] || 0) + 1;
  recalcCps();
  updateCounter();
  renderShop();
  log(`Purchased ${b.name}  (${state.buildings[b.id]} owned)`);
}

function buyUpgrade(u) {
  if (state.cookies < u.cost) return;
  if (state.upgrades[u.id]) return;
  state.cookies -= u.cost;
  state.upgrades[u.id] = true;
  u.apply();
  updateCounter();
  renderShop();
  log(`Upgrade unlocked: ${u.name}`);
}

function checkUpgradesAvailability() {
  // Re-render upgrades whenever cookies change, to show/hide them
  renderUpgrades();
}

// ─── Passive Income Loop ──────────────────────────────────────────────────────
const TICK_MS = 100; // update every 100ms for smooth counter

setInterval(() => {
  const gain = state.cookiesPerSecond * (TICK_MS / 1000);
  if (gain > 0) {
    state.cookies += gain;
    state.totalCookies += gain;
    updateCounter();
    renderBuildings(); // refresh affordability
  }
}, TICK_MS);

// ─── Cookie Animations ────────────────────────────────────────────────────────
// Slowly cycle through ASCII cookie art frames for idle animation
const COOKIE_FRAMES = [
`        .-------.
      .'         \`.
     /  .  '  .  . \\
    | '  (o)   (o) '|
    |  .   \`---'  . |
     \\  ' . ___ .' /
      \`.  \`-----' .'
        \`---------'`,

`        .-------.
      .'         \`.
     /  *  '  *  . \\
    | '  (o)   (o) '|
    |  *   \`---'  * |
     \\  * . ___ .' /
      \`.  \`-----' .'
        \`---------'`,

`        .-------.
      .'    *    \`.
     /  .  '  .  . \\
    | '  (@)   (@) '|
    |  .   \`---'  . |
     \\  ' . ___ .' /
      \`.  \`-----' .'
        \`---------'`,
];

let frameIdx = 0;
setInterval(() => {
  if (state.cookiesPerSecond === 0) return; // only animate when buildings active
  frameIdx = (frameIdx + 1) % COOKIE_FRAMES.length;
  cookieEl.textContent = COOKIE_FRAMES[frameIdx];
}, 600);

// ─── Milestones ───────────────────────────────────────────────────────────────
const MILESTONES = [
  { at: 100,       msg: '100 cookies baked! The terminal is warm.' },
  { at: 1000,      msg: '1,000 cookies! Your cursor glows.' },
  { at: 10000,     msg: '10,000 cookies! The grandma approves.' },
  { at: 100000,    msg: '100k cookies! The farm hums with activity.' },
  { at: 1000000,   msg: '1 million cookies! A legend of the CLI.' },
  { at: 1000000000,msg: '1 BILLION cookies! You are the cookie god.' },
];
let milestoneIdx = 0;

setInterval(() => {
  if (milestoneIdx < MILESTONES.length) {
    const m = MILESTONES[milestoneIdx];
    if (state.totalCookies >= m.at) {
      log(`*** MILESTONE: ${m.msg}`);
      milestoneIdx++;
    }
  }
}, 500);

// ─── Init ─────────────────────────────────────────────────────────────────────
renderShop();
updateCounter();
log('Game started. Click the cookie!');
