/* ============================================================
   NEON MINER v7 — ВСЁ РАБОТАЕТ
   Главный фикс: единый делегированный обработчик на document.body,
   рендеры после cacheDOM, защита от null.
   ============================================================ */

const SAVE_KEY = 'neonMiner_v7_save';
const SAVE_INTERVAL = 5000;
const CLICK_COOLDOWN = 50;

// ========== МАГАЗИН ==========
const SHOP_ITEMS = [
    // Бусты — РАБОТАЮТ: активируются и складываются
    { id: 'boost2x', name: 'Буст 2x на 2 мин', desc: 'Удваивает весь доход на 2 минуты', icon: '⚡', price: 1500, category: 'boosts', type: 'timedBoost', duration: 120000, multiplier: 2 },
    { id: 'boost5x', name: 'Мега-буст 5x на 1 мин', desc: 'Пятикратный доход на 60 секунд', icon: '🔥', price: 6000, category: 'boosts', type: 'timedBoost', duration: 60000, multiplier: 5 },
    { id: 'clickStorm', name: 'Клик-шторм', desc: 'Каждый клик даёт x10 на 30 секунд', icon: '🌪️', price: 3000, category: 'boosts', type: 'clickBoost', duration: 30000, multiplier: 10 },
    { id: 'instantCash', name: 'Мгновенный кэш', desc: 'Моментально даёт 10% от текущего баланса', icon: '💸', price: 2000, category: 'boosts', type: 'instantCash', percent: 0.1 },
    // Множители — постоянные
    { id: 'permMult1', name: 'Множитель дохода I', desc: 'Постоянно +10% ко всему доходу', icon: '📈', price: 8000, category: 'multipliers', type: 'permanentMult', value: 0.1 },
    { id: 'permMult2', name: 'Множитель дохода II', desc: 'Постоянно +25% ко всему доходу', icon: '📊', price: 40000, category: 'multipliers', type: 'permanentMult', value: 0.25 },
    { id: 'permMult3', name: 'Множитель дохода III', desc: 'Постоянно +50% ко всему доходу', icon: '🚀', price: 150000, category: 'multipliers', type: 'permanentMult', value: 0.5 },
    { id: 'clickMult', name: 'Усиление клика', desc: '+100% к силе клика навсегда', icon: '👆', price: 25000, category: 'multipliers', type: 'clickMult', value: 1 },
    { id: 'farmMult', name: 'Усиление ферм', desc: '+100% к доходу ферм навсегда', icon: '🏭', price: 50000, category: 'multipliers', type: 'farmMult', value: 1 },
    // Скины
    { id: 'skin_gold', name: 'Золотая кнопка', desc: 'Золотое свечение кнопки', icon: '🥇', price: 5000, category: 'skins', type: 'skin', skin: 'gold' },
    { id: 'skin_red', name: 'Красный неон', desc: 'Агрессивный красный стиль', icon: '🔴', price: 8000, category: 'skins', type: 'skin', skin: 'red' },
    { id: 'skin_green', name: 'Матрица', desc: 'Зелёный хакерский стиль', icon: '🟢', price: 12000, category: 'skins', type: 'skin', skin: 'green' },
    { id: 'skin_rainbow', name: 'Радужная кнопка', desc: 'Легендарный переливающийся скин', icon: '🌈', price: 80000, category: 'skins', type: 'skin', skin: 'rainbow' },
    // Особые
    { id: 'autoClicker', name: 'Авто-кликер', desc: 'Автоматически кликает 1 раз/сек', icon: '🤖', price: 35000, category: 'special', type: 'autoClicker' },
    { id: 'luckCharm', name: 'Талисман удачи', desc: '+5% к силе клика за каждое достижение', icon: '🍀', price: 25000, category: 'special', type: 'luckCharm' },
    { id: 'offlineMaster', name: 'Мастер оффлайна', desc: 'Оффлайн-доход до 8 часов вместо 2', icon: '💤', price: 18000, category: 'special', type: 'offlineMaster' },
    { id: 'critChance', name: 'Критический клик', desc: '15% шанс двойного клика', icon: '💥', price: 40000, category: 'special', type: 'critChance' },
];

// ========== ИССЛЕДОВАНИЯ ==========
const RESEARCH = [
    { id: 'r1', name: 'Глубокий майнинг', desc: '+20% к силе клика', icon: '⛏️', price: 10000, effect: { clickMult: 0.2 } },
    { id: 'r2', name: 'Энергоэффективность', desc: '+15% к доходу ферм', icon: '⚡', price: 20000, effect: { farmMult: 0.15 } },
    { id: 'r3', name: 'Квантовые вычисления', desc: '+30% к силе клика', icon: '⚛️', price: 60000, effect: { clickMult: 0.3 } },
    { id: 'r4', name: 'Автономные фабрики', desc: '+40% к доходу ферм', icon: '🏭', price: 120000, effect: { farmMult: 0.4 } },
    { id: 'r5', name: 'ИИ-оптимизация', desc: '+10% ко всему доходу', icon: '🧠', price: 200000, effect: { globalMult: 0.1 } },
    { id: 'r6', name: 'Нанотехнологии', desc: '+15% ко всему доходу', icon: '🔬', price: 400000, effect: { globalMult: 0.15 } },
    { id: 'r7', name: 'Термоядерный синтез', desc: '+25% ко всему доходу', icon: '☢️', price: 800000, effect: { globalMult: 0.25 } },
    { id: 'r8', name: 'Квантовая сингулярность', desc: '+50% ко всему доходу', icon: '🌌', price: 2000000, effect: { globalMult: 0.5 } },
];

// ========== КВЕСТЫ ==========
const QUESTS = [
    { id: 'q1', name: 'Первые шаги', desc: 'Сделай 100 кликов', icon: '👣', target: 100, check: (s) => s.totalClicks, reward: 500 },
    { id: 'q2', name: 'Майнер-стажёр', desc: 'Накопи 5 000 NEON', icon: '⛏️', target: 5000, check: (s) => s.totalEarnedAllTime, reward: 1000 },
    { id: 'q3', name: 'Фермер', desc: 'Купи 5 ферм', icon: '🏭', target: 5, check: (s) => s.farms.reduce((a, f) => a + f.owned, 0), reward: 3000 },
    { id: 'q4', name: 'Апгрейдер', desc: 'Купи 10 улучшений клика', icon: '⚡', target: 10, check: (s) => s.clickUpgrades.reduce((a, u) => a + u.owned, 0), reward: 5000 },
    { id: 'q5', name: 'Шопоголик', desc: 'Купи 3 товара в магазине', icon: '🛒', target: 3, check: (s) => s.purchasedItems.length, reward: 8000 },
    { id: 'q6', name: 'Компания растёт', desc: 'Найди 5 работников', icon: '👥', target: 5, check: (s) => s.workers.reduce((a, w) => a + w.owned, 0), reward: 15000 },
    { id: 'q7', name: 'Учёный', desc: 'Изучи 3 исследования', icon: '🔬', target: 3, check: (s) => s.completedResearch.length, reward: 50000 },
    { id: 'q8', name: 'Миллионер', desc: 'Заработай 1M NEON за всё время', icon: '💰', target: 1000000, check: (s) => s.totalEarnedAllTime, reward: 100000 },
];

// ========== РАБОТНИКИ ==========
const WORKERS_DEF = [
    { id: 'w1', name: 'Стажёр', desc: '+2% к доходу', icon: '👦', baseCost: 5000, costMult: 1.5, effect: 0.02 },
    { id: 'w2', name: 'Разработчик', desc: '+5% к доходу', icon: '👨‍💻', baseCost: 25000, costMult: 1.55, effect: 0.05 },
    { id: 'w3', name: 'Инженер', desc: '+10% к доходу', icon: '👷', baseCost: 100000, costMult: 1.6, effect: 0.1 },
    { id: 'w4', name: 'Аналитик', desc: '+15% к доходу', icon: '🕵️', baseCost: 500000, costMult: 1.65, effect: 0.15 },
    { id: 'w5', name: 'Топ-менеджер', desc: '+25% к доходу', icon: '🕴️', baseCost: 2000000, costMult: 1.7, effect: 0.25 },
];

// ========== ЗДАНИЯ ==========
const BUILDINGS_DEF = [
    { id: 'b1', name: 'Офис', desc: '+50 NEON/сек', icon: '🏢', baseCost: 20000, costMult: 1.4, effect: 50 },
    { id: 'b2', name: 'Завод', desc: '+300 NEON/сек', icon: '🏭', baseCost: 150000, costMult: 1.45, effect: 300 },
    { id: 'b3', name: 'Лаборатория', desc: '+2000 NEON/сек', icon: '🔬', baseCost: 1000000, costMult: 1.5, effect: 2000 },
    { id: 'b4', name: 'Космопорт', desc: '+15000 NEON/сек', icon: '🚀', baseCost: 10000000, costMult: 1.55, effect: 15000 },
];

// ========== СЛУЧАЙНЫЕ СОБЫТИЯ ==========
const EVENTS = [
    { id: 'goldRush', icon: '💰', text: 'Золотая жила! +30% баланса', action: (s) => { s.balance *= 1.3; } },
    { id: 'hackers', icon: '💀', text: 'Налёт хакеров! -10% баланса', action: (s) => { s.balance *= 0.9; } },
    { id: 'pump', icon: '📈', text: 'Памп курса! +20% баланса', action: (s) => { s.balance *= 1.2; } },
    { id: 'bonus', icon: '🎁', text: 'Бонус от биржи! +5000 NEON', action: (s) => { s.balance += 5000; } },
    { id: 'boostEvent', icon: '⚡', text: 'Случайный буст x3 на 20 сек!', action: (s) => {
        s.activeBoosts.push({ id: 'event_' + Date.now(), type: 'timedBoost', multiplier: 3, endTime: Date.now() + 20000 });
    }},
];

// ========== ДЕФОЛТ ==========
function getDefaultState() {
    return {
        balance: 0, totalClicks: 0, totalEarned: 0, totalEarnedAllTime: 0,
        playTime: 0, prestigeLevel: 0, prestigePoints: 0,
        clickUpgrades: [
            { id: 'pickaxe', name: 'Кибер-кирка', desc: '+1 NEON за клик', baseCost: 25, costMult: 1.18, effect: 1, owned: 0, icon: '⛏️' },
            { id: 'gpu', name: 'Нейро-GPU', desc: '+5 NEON за клик', baseCost: 250, costMult: 1.2, effect: 5, owned: 0, icon: '🖥️' },
            { id: 'quantum', name: 'Квантовый чип', desc: '+25 NEON за клик', baseCost: 2500, costMult: 1.24, effect: 25, owned: 0, icon: '⚛️' },
            { id: 'ai', name: 'ИИ-майнер', desc: '+150 NEON за клик', baseCost: 30000, costMult: 1.3, effect: 150, owned: 0, icon: '🤖' },
            { id: 'singularity', name: 'Сингулярность', desc: '+1000 NEON за клик', baseCost: 400000, costMult: 1.38, effect: 1000, owned: 0, icon: '🌌' },
        ],
        farms: [
            { id: 'rig', name: 'Майнинг-риг', desc: '+1 NEON/сек', baseCost: 120, costMult: 1.18, effect: 1, owned: 0, icon: '🖲️' },
            { id: 'farm', name: 'Ферма видеокарт', desc: '+8 NEON/сек', baseCost: 1200, costMult: 1.21, effect: 8, owned: 0, icon: '🏭' },
            { id: 'datacenter', name: 'Дата-центр', desc: '+50 NEON/сек', baseCost: 12000, costMult: 1.26, effect: 50, owned: 0, icon: '🏢' },
            { id: 'orbital', name: 'Орбитальная станция', desc: '+400 NEON/сек', baseCost: 150000, costMult: 1.32, effect: 400, owned: 0, icon: '🛰️' },
            { id: 'dyson', name: 'Сфера Дайсона', desc: '+3000 NEON/сек', baseCost: 2000000, costMult: 1.38, effect: 3000, owned: 0, icon: '☀️' },
        ],
        workers: WORKERS_DEF.map(w => ({ ...w, owned: 0 })),
        buildings: BUILDINGS_DEF.map(b => ({ ...b, owned: 0 })),
        companyLevel: 1,
        achievements: [], purchasedItems: [], activeBoosts: [],
        completedResearch: [], completedQuests: [], claimedQuests: [],
        currentSkin: 'default',
        settings: { sound: true, bgParticles: true, autoSave: true },
        dailyStreak: 0, lastDailyClaim: 0,
        petFed: 0, lastPetFeed: 0,
        combo: 0, lastClickAt: 0,
        lastSave: Date.now(),
    };
}

const ACHIEVEMENTS = [
    { id: 'first_click', name: 'Первый клик', desc: 'Сделай первый клик', icon: '👆', check: (s) => s.totalClicks >= 1, reward: 0.01 },
    { id: 'clicks_100', name: 'Кликер-новичок', desc: '100 кликов', icon: '💪', check: (s) => s.totalClicks >= 100, reward: 0.02 },
    { id: 'clicks_1000', name: 'Кликер-про', desc: '1000 кликов', icon: '🔥', check: (s) => s.totalClicks >= 1000, reward: 0.03 },
    { id: 'clicks_10000', name: 'Кликер-легенда', desc: '10000 кликов', icon: '👑', check: (s) => s.totalClicks >= 10000, reward: 0.05 },
    { id: 'balance_100', name: 'Первая сотня', desc: 'Накопи 100 NEON', icon: '💵', check: (s) => s.balance >= 100, reward: 0.01 },
    { id: 'balance_1k', name: 'Тысячник', desc: 'Накопи 1000 NEON', icon: '💰', check: (s) => s.balance >= 1000, reward: 0.02 },
    { id: 'balance_10k', name: 'Крипто-магнат', desc: 'Накопи 10000 NEON', icon: '💎', check: (s) => s.balance >= 10000, reward: 0.03 },
    { id: 'balance_1m', name: 'Миллионер', desc: 'Накопи 1M NEON', icon: '🏆', check: (s) => s.balance >= 1e6, reward: 0.1 },
    { id: 'first_farm', name: 'Фермер', desc: 'Купи первую ферму', icon: '🏭', check: (s) => s.farms.some(f => f.owned > 0), reward: 0.01 },
    { id: 'first_upgrade', name: 'Апгрейд', desc: 'Купи первое улучшение клика', icon: '⚡', check: (s) => s.clickUpgrades.some(u => u.owned > 0), reward: 0.01 },
    { id: 'first_worker', name: 'HR-менеджер', desc: 'Найми первого работника', icon: '👥', check: (s) => s.workers.some(w => w.owned > 0), reward: 0.02 },
    { id: 'first_building', name: 'Застройщик', desc: 'Купи первое здание', icon: '🏗️', check: (s) => s.buildings.some(b => b.owned > 0), reward: 0.02 },
    { id: 'first_shop', name: 'Шопоголик', desc: 'Купи первый товар в магазине', icon: '🛒', check: (s) => s.purchasedItems.length > 0, reward: 0.02 },
    { id: 'shop_5', name: 'Коллекционер', desc: 'Купи 5 товаров в магазине', icon: '🎁', check: (s) => s.purchasedItems.length >= 5, reward: 0.05 },
    { id: 'first_research', name: 'Учёный', desc: 'Заверши первое исследование', icon: '🔬', check: (s) => s.completedResearch.length > 0, reward: 0.03 },
    { id: 'perSecond_100', name: 'Поток дохода', desc: '100 NEON/сек', icon: '🌊', check: (s) => getPerSecond(s) >= 100, reward: 0.02 },
    { id: 'perSecond_10k', name: 'Завод', desc: '10000 NEON/сек', icon: '🏗️', check: (s) => getPerSecond(s) >= 10000, reward: 0.05 },
    { id: 'prestige_1', name: 'Перерождение', desc: 'Сделай первый престиж', icon: '✦', check: (s) => s.prestigeLevel >= 1, reward: 0.05 },
    { id: 'prestige_5', name: 'Мастер престижа', desc: '5 уровней престижа', icon: '🌟', check: (s) => s.prestigeLevel >= 5, reward: 0.1 },
    { id: 'prestige_10', name: 'Бессмертный', desc: '10 уровней престижа', icon: '♾️', check: (s) => s.prestigeLevel >= 10, reward: 0.2 },
];

let state = getDefaultState();
let currentShopCat = 'boosts';
let currentBet = 100;
let lastClickTime = 0;

// ========== КЭШ DOM ==========
const el = {};
function cacheDOM() {
    const ids = ['balance','clickValue','perSecond','totalClicks','prestigeBonus','prestigeLevel',
        'clickBtn','clickUpgrades','farmUpgrades','cryptoIcon','bgCanvas','shopList','toastContainer',
        'floatContainer','activeBoostsBar','workersList','buildingsList','companyLevel','companyBonus',
        'upgradeCompanyBtn','researchList','questList','pLevel','pMultiplier','pCores','prestigeBtn',
        'achievementsList','statsGrid','casinoSlots','casinoResult','spinBtn','betAmount','dailyStreak',
        'dailyClaimBtn','pet','petIcon','petMood','comboDisplay','eventBanner','eventIcon','eventText',
        'eventBtn','pulseGame'];
    ids.forEach(id => { el[id] = document.getElementById(id); });
    el.balanceDisplay = document.querySelector('.balance-display');
    // Проверка критичных элементов
    if (!el.clickBtn || !el.balance) {
        console.error('Критичные элементы не найдены!');
    }
}

// ========== УТИЛИТЫ ==========
function formatNumber(num) {
    if (num >= 1e15) return (num / 1e15).toFixed(2) + 'Qa';
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return Math.floor(num).toString();
}
function formatTime(ms) {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}ч ${m}м`;
    if (m > 0) return `${m}м ${sec}с`;
    return `${sec}с`;
}
function getCost(item) { return Math.floor(item.baseCost * Math.pow(item.costMult, item.owned)); }
function getPrestigeMultiplier(s = state) { return 1 + s.prestigeLevel * 0.25; }
function getShopMultiplier(s = state) {
    let m = 1;
    s.purchasedItems.forEach(id => {
        const it = SHOP_ITEMS.find(i => i.id === id);
        if (it && it.type === 'permanentMult') m += it.value;
    });
    return m;
}
function getResearchMultiplier(s = state, key) {
    let m = 1;
    s.completedResearch.forEach(id => {
        const r = RESEARCH.find(r => r.id === id);
        if (r && r.effect[key]) m += r.effect[key];
    });
    return m;
}
function getActiveBoostMultiplier(s = state) {
    let m = 1;
    const now = Date.now();
    s.activeBoosts.forEach(b => { if (b.endTime > now && b.type === 'timedBoost') m *= b.multiplier; });
    return m;
}
function getCompanyMultiplier(s = state) {
    let m = 1 + (s.companyLevel - 1) * 0.05;
    s.workers.forEach(w => m += w.owned * w.effect);
    return m;
}
function getBuildingIncome(s = state) {
    let inc = 0;
    s.buildings.forEach(b => inc += b.owned * b.effect);
    return inc;
}
function getAchievementBonus(s = state) {
    let bonus = 0;
    s.achievements.forEach(id => {
        const a = ACHIEVEMENTS.find(a => a.id === id);
        if (a) bonus += a.reward;
    });
    return bonus;
}
function getClickPower(s = state) {
    let power = 1;
    s.clickUpgrades.forEach(u => power += u.effect * u.owned);
    s.purchasedItems.forEach(id => {
        const it = SHOP_ITEMS.find(i => i.id === id);
        if (it?.type === 'clickMult') power *= (1 + it.value);
    });
    if (s.purchasedItems.includes('luckCharm')) power *= (1 + s.achievements.length * 0.05);
    power *= getResearchMultiplier(s, 'clickMult');
    const now = Date.now();
    s.activeBoosts.forEach(b => { if (b.endTime > now && b.type === 'clickBoost') power *= b.multiplier; });
    // Комбо
    power *= (1 + s.combo * 0.1);
    return power * getPrestigeMultiplier(s) * getShopMultiplier(s) * getCompanyMultiplier(s) * (1 + getAchievementBonus(s));
}
function getPerSecond(s = state) {
    let ps = 0;
    s.farms.forEach(f => ps += f.effect * f.owned);
    ps *= getResearchMultiplier(s, 'farmMult');
    ps += getBuildingIncome(s);
    s.purchasedItems.forEach(id => {
        const it = SHOP_ITEMS.find(i => i.id === id);
        if (it?.type === 'farmMult') ps *= (1 + it.value);
    });
    // Питомец даёт бонус если покормлен недавно
    if (s.petFed > 0 && Date.now() - s.lastPetFeed < 60000) ps *= 1.5;
    return ps * getPrestigeMultiplier(s) * getShopMultiplier(s) * getCompanyMultiplier(s)
        * getResearchMultiplier(s, 'globalMult') * getActiveBoostMultiplier(s) * (1 + getAchievementBonus(s));
}

// ========== ЗВУКИ ==========
let audioCtx = null;
function playSound(type) {
    if (!state.settings.sound) return;
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain); gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;
        const freq = { click: [600, 300], buy: [400, 900], achievement: [523, 784], prestige: [200, 1200], error: [200, 100], jackpot: [400, 1600] }[type] || [400, 400];
        const dur = type === 'prestige' ? 0.6 : type === 'achievement' ? 0.4 : type === 'jackpot' ? 0.5 : 0.15;
        osc.type = type === 'error' ? 'square' : type === 'prestige' ? 'sawtooth' : type === 'click' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq[0], now);
        osc.frequency.exponentialRampToValueAtTime(freq[1], now + dur);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.start(now); osc.stop(now + dur);
    } catch (e) {}
}

function showToast(msg, type = 'success') {
    if (!el.toastContainer) return;
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.textContent = msg;
    el.toastContainer.appendChild(t);
    setTimeout(() => t.remove(), 3500);
}

function spawnFloatNumber(x, y, text, color = '#00ffff') {
    if (!el.floatContainer) return;
    const d = document.createElement('div');
    d.className = 'float-num';
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    d.style.color = color;
    d.style.textShadow = `0 0 15px ${color}, 0 0 30px ${color}`;
    el.floatContainer.appendChild(d);
    setTimeout(() => d.remove(), 1100);
}

// ========== УЛУЧШЕНИЯ / РАБОТНИКИ / ЗДАНИЯ ==========
function buildUpgradeList(list, container, type) {
    if (!container) return;
    container.innerHTML = '';
    list.forEach(item => {
        const card = document.createElement('div');
        card.className = 'upgrade-card';
        card.dataset.id = item.id;
        card.dataset.type = type;
        card.innerHTML = `
            <div class="upgrade-info">
                <div class="upgrade-name">${item.icon} ${item.name}</div>
                <div class="upgrade-desc">${item.desc}</div>
                <div class="upgrade-owned">Куплено: <span class="owned-count">0</span></div>
            </div>
            <button class="buy-btn" data-id="${item.id}" data-type="${type}"><span class="buy-cost">0</span> NEON</button>
        `;
        container.appendChild(card);
    });
}
function updateUpgradeList(list, container) {
    if (!container) return;
    list.forEach(item => {
        const card = container.querySelector(`[data-id="${item.id}"]`);
        if (!card) return;
        const cost = getCost(item);
        const oc = card.querySelector('.owned-count');
        const bc = card.querySelector('.buy-cost');
        const btn = card.querySelector('.buy-btn');
        if (oc) oc.textContent = item.owned;
        if (bc) bc.textContent = formatNumber(cost);
        if (btn) btn.disabled = state.balance < cost;
    });
}

function buildWorkersList() {
    if (!el.workersList) return;
    el.workersList.innerHTML = '';
    state.workers.forEach(w => {
        const card = document.createElement('div');
        card.className = 'worker-card';
        card.dataset.id = w.id;
        card.innerHTML = `
            <div class="worker-head">
                <div class="worker-avatar">${w.icon}</div>
                <div><div class="worker-name">${w.name}</div><div class="worker-desc">${w.desc}</div></div>
            </div>
            <div class="worker-stats">Нанято: <span class="worker-owned">0</span> · <span class="worker-cost">0</span> NEON</div>
            <button class="worker-btn" data-id="${w.id}">НАНЯТЬ</button>
        `;
        el.workersList.appendChild(card);
    });
}
function updateWorkersList() {
    if (!el.workersList) return;
    state.workers.forEach(w => {
        const card = el.workersList.querySelector(`[data-id="${w.id}"]`);
        if (!card) return;
        const cost = getCost(w);
        const wo = card.querySelector('.worker-owned');
        const wc = card.querySelector('.worker-cost');
        const btn = card.querySelector('.worker-btn');
        if (wo) wo.textContent = w.owned;
        if (wc) wc.textContent = formatNumber(cost);
        if (btn) { btn.disabled = state.balance < cost; btn.textContent = `НАНЯТЬ (${formatNumber(cost)})`; }
    });
}

function buildBuildingsList() {
    if (!el.buildingsList) return;
    el.buildingsList.innerHTML = '';
    state.buildings.forEach(b => {
        const card = document.createElement('div');
        card.className = 'upgrade-card';
        card.dataset.id = b.id;
        card.innerHTML = `
            <div class="upgrade-info">
                <div class="upgrade-name">${b.icon} ${b.name}</div>
                <div class="upgrade-desc">${b.desc}</div>
                <div class="upgrade-owned">Построено: <span class="owned-count">0</span></div>
            </div>
            <button class="buy-btn" data-id="${b.id}" data-type="building"><span class="buy-cost">0</span> NEON</button>
        `;
        el.buildingsList.appendChild(card);
    });
}
function updateBuildingsList() {
    if (!el.buildingsList) return;
    state.buildings.forEach(b => {
        const card = el.buildingsList.querySelector(`[data-id="${b.id}"]`);
        if (!card) return;
        const cost = getCost(b);
        const oc = card.querySelector('.owned-count');
        const bc = card.querySelector('.buy-cost');
        const btn = card.querySelector('.buy-btn');
        if (oc) oc.textContent = b.owned;
        if (bc) bc.textContent = formatNumber(cost);
        if (btn) btn.disabled = state.balance < cost;
    });
}

// ========== МАГАЗИН ==========
function renderShop() {
    if (!el.shopList) return;
    const items = SHOP_ITEMS.filter(i => i.category === currentShopCat);
    el.shopList.innerHTML = '';
    items.forEach(item => {
        const owned = state.purchasedItems.includes(item.id);
        const canAfford = state.balance >= item.price;
        const isTimed = item.type === 'timedBoost' || item.type === 'clickBoost';
        const isInstant = item.type === 'instantCash';
        const isSkin = item.type === 'skin';
        const isEquipped = isSkin && state.currentSkin === item.skin;

        let btnText, btnDisabled, btnClass = '';
        if (isTimed || isInstant) { btnText = 'КУПИТЬ'; btnDisabled = !canAfford; }
        else if (owned) {
            if (isSkin) {
                if (isEquipped) { btnText = '✓ АКТИВЕН'; btnDisabled = true; btnClass = 'owned-btn'; }
                else { btnText = 'ПРИМЕНИТЬ'; btnDisabled = false; }
            } else { btnText = '✓ КУПЛЕНО'; btnDisabled = true; btnClass = 'owned-btn'; }
        } else { btnText = 'КУПИТЬ'; btnDisabled = !canAfford; }

        const card = document.createElement('div');
        card.className = 'shop-item' + (owned && !isTimed && !isInstant ? ' owned' : '');
        card.innerHTML = `
            <div class="shop-item-icon">${item.icon}</div>
            <div class="shop-item-name">${item.name}</div>
            <div class="shop-item-desc">${item.desc}</div>
            <div class="shop-item-price">💰 ${formatNumber(item.price)} NEON</div>
            <button class="shop-buy-btn ${btnClass}" data-id="${item.id}" data-buy-shop="1" ${btnDisabled ? 'disabled' : ''}>${btnText}</button>
        `;
        el.shopList.appendChild(card);
    });
}

// ========== НАУКА ==========
function renderResearch() {
    if (!el.researchList) return;
    el.researchList.innerHTML = '';
    RESEARCH.forEach(r => {
        const done = state.completedResearch.includes(r.id);
        const canAfford = state.balance >= r.price;
        const card = document.createElement('div');
        card.className = 'research-card' + (done ? ' done' : '');
        card.innerHTML = `
            <div class="research-icon">${r.icon}</div>
            <div class="research-info">
                <div class="research-name">${r.name}</div>
                <div class="research-desc">${r.desc}</div>
            </div>
            ${done
                ? `<div class="research-done-badge">✓ Изучено</div>`
                : `<button class="buy-btn" data-id="${r.id}" data-buy-research="1" ${!canAfford ? 'disabled' : ''}>${formatNumber(r.price)} NEON</button>`}
        `;
        el.researchList.appendChild(card);
    });
}

// ========== КВЕСТЫ ==========
function renderQuests() {
    if (!el.questList) return;
    el.questList.innerHTML = '';
    QUESTS.forEach(q => {
        const completed = state.completedQuests.includes(q.id);
        const claimed = state.claimedQuests.includes(q.id);
        const progress = Math.min(q.check(state), q.target);
        const card = document.createElement('div');
        card.className = 'quest-card' + (completed ? ' completed' : '') + (claimed ? ' claimed' : '');
        card.innerHTML = `
            <div class="quest-icon">${q.icon}</div>
            <div class="quest-info">
                <div class="quest-name">${q.name}</div>
                <div class="quest-desc">${q.desc}</div>
                <div class="quest-progress">${formatNumber(progress)} / ${formatNumber(q.target)} · Награда: ${formatNumber(q.reward)} NEON</div>
            </div>
            <button class="quest-claim-btn" data-id="${q.id}" data-claim-quest="1" ${!completed || claimed ? 'disabled' : ''}>
                ${claimed ? '✓ ПОЛУЧЕНО' : completed ? 'ЗАБРАТЬ' : 'В ПРОЦЕССЕ'}
            </button>
        `;
        el.questList.appendChild(card);
    });
}

// ========== ДОСТИЖЕНИЯ ==========
function checkAchievements() {
    ACHIEVEMENTS.forEach(ach => {
        if (!state.achievements.includes(ach.id) && ach.check(state)) {
            state.achievements.push(ach.id);
            showToast(`🏆 Достижение: ${ach.name} (+${(ach.reward * 100).toFixed(0)}% дохода)`, 'achievement');
            playSound('achievement');
        }
    });
}
function renderAchievements() {
    if (!el.achievementsList) return;
    el.achievementsList.innerHTML = '';
    ACHIEVEMENTS.forEach(ach => {
        const unlocked = state.achievements.includes(ach.id);
        const div = document.createElement('div');
        div.className = 'achievement' + (unlocked ? ' unlocked' : '');
        div.innerHTML = `
            <div class="achievement-icon">${ach.icon}</div>
            <div class="achievement-info">
                <div class="achievement-name">${ach.name}</div>
                <div class="achievement-desc">${ach.desc} · +${(ach.reward * 100).toFixed(0)}%</div>
            </div>
        `;
        el.achievementsList.appendChild(div);
    });
}

// ========== СТАТИСТИКА ==========
function renderStats() {
    if (!el.statsGrid) return;
    const stats = [
        { label: 'Баланс', value: formatNumber(state.balance) },
        { label: 'Всего кликов', value: formatNumber(state.totalClicks) },
        { label: 'Заработано всего', value: formatNumber(state.totalEarnedAllTime) },
        { label: 'Доход/сек', value: formatNumber(getPerSecond()) },
        { label: 'Сила клика', value: formatNumber(getClickPower()) },
        { label: 'Уровень компании', value: state.companyLevel },
        { label: 'Работников', value: state.workers.reduce((a, w) => a + w.owned, 0) },
        { label: 'Зданий', value: state.buildings.reduce((a, b) => a + b.owned, 0) },
        { label: 'Уровень престижа', value: state.prestigeLevel },
        { label: 'Ядер престижа', value: formatNumber(state.prestigePoints) },
        { label: 'Достижений', value: `${state.achievements.length}/${ACHIEVEMENTS.length}` },
        { label: 'Исследований', value: `${state.completedResearch.length}/${RESEARCH.length}` },
        { label: 'Квестов', value: `${state.claimedQuests.length}/${QUESTS.length}` },
        { label: 'Товаров куплено', value: state.purchasedItems.length },
        { label: 'Бонус достижений', value: '+' + (getAchievementBonus() * 100).toFixed(0) + '%' },
        { label: 'Время в игре', value: formatTime(state.playTime) },
    ];
    el.statsGrid.innerHTML = stats.map(s => `
        <div class="stat-box">
            <div class="stat-box-label">${s.label}</div>
            <div class="stat-box-value">${s.value}</div>
        </div>
    `).join('');
}

// ========== ДЕЙСТВИЯ ==========
function mine(e) {
    const now = Date.now();
    if (now - lastClickTime < CLICK_COOLDOWN) return;
    lastClickTime = now;

    // Комбо
    if (now - state.lastClickAt < 800) state.combo = Math.min(state.combo + 1, 5);
    else state.combo = 0;
    state.lastClickAt = now;

    let power = getClickPower();
    let crit = false;
    if (state.purchasedItems.includes('critChance') && Math.random() < 0.15) {
        power *= 2; crit = true;
    }
    state.balance += power;
    state.totalClicks++;
    state.totalEarned += power;
    state.totalEarnedAllTime += power;

    const rect = el.clickBtn.getBoundingClientRect();
    const x = rect.left + rect.width / 2 + (Math.random() - 0.5) * 80;
    const y = rect.top + rect.height / 2;
    spawnFloatNumber(x, y, (crit ? 'КРИТ! +' : '+') + formatNumber(power), crit ? '#ff00ff' : '#00ffff');

    el.balanceDisplay.classList.add('bump');
    setTimeout(() => el.balanceDisplay.classList.remove('bump'), 150);
    playSound('click');
    checkAchievements();
    updateStatsUI();
    updateComboUI();
}

function updateComboUI() {
    if (!el.comboDisplay) return;
    if (state.combo > 0) {
        el.comboDisplay.textContent = `COMBO x${(1 + state.combo * 0.1).toFixed(1)}`;
        el.comboDisplay.classList.add('active');
    } else {
        el.comboDisplay.textContent = '';
        el.comboDisplay.classList.remove('active');
    }
}

function buyUpgrade(id, type) {
    const list = type === 'farm' ? state.farms : state.clickUpgrades;
    const item = list.find(u => u.id === id);
    if (!item) return;
    const cost = getCost(item);
    if (state.balance < cost) { playSound('error'); showToast('❌ Недостаточно NEON', 'error'); return; }
    state.balance -= cost;
    item.owned++;
    playSound('buy');
    showToast(`✅ ${item.name} куплено! (${item.owned})`, 'success');
    checkAchievements();
    updateUI();
    saveGame();
}

function buyBuilding(id) {
    const b = state.buildings.find(b => b.id === id);
    if (!b) return;
    const cost = getCost(b);
    if (state.balance < cost) { playSound('error'); showToast('❌ Недостаточно NEON', 'error'); return; }
    state.balance -= cost;
    b.owned++;
    playSound('buy');
    showToast(`🏗️ ${b.name} построен!`, 'success');
    checkAchievements();
    updateUI();
    saveGame();
}

function hireWorker(id) {
    const w = state.workers.find(w => w.id === id);
    if (!w) return;
    const cost = getCost(w);
    if (state.balance < cost) { playSound('error'); showToast('❌ Недостаточно NEON', 'error'); return; }
    state.balance -= cost;
    w.owned++;
    playSound('buy');
    showToast(`👥 ${w.name} нанят!`, 'success');
    checkAchievements();
    updateUI();
    saveGame();
}

function buyShopItem(id) {
    const item = SHOP_ITEMS.find(i => i.id === id);
    if (!item) return;
    const owned = state.purchasedItems.includes(item.id);
    const isSkin = item.type === 'skin';
    const isEquipped = isSkin && state.currentSkin === item.skin;

    // Применение скина
    if (isSkin && owned && !isEquipped) {
        state.currentSkin = item.skin;
        applySkin(item.skin);
        showToast(`🎨 Скин "${item.name}" применён!`, 'success');
        playSound('buy');
        renderShop();
        saveGame();
        return;
    }

    // Проверка денег
    if (state.balance < item.price) {
        showToast('❌ Недостаточно NEON', 'error');
        playSound('error');
        return;
    }

    state.balance -= item.price;
    playSound('buy');

    switch (item.type) {
        case 'timedBoost':
        case 'clickBoost':
            state.activeBoosts.push({
                id: item.id + '_' + Date.now(),
                type: item.type,
                multiplier: item.multiplier,
                endTime: Date.now() + item.duration,
            });
            showToast(`⚡ ${item.name} активирован!`, 'success');
            break;
        case 'instantCash': {
            const gain = state.balance * item.percent;
            state.balance += gain;
            state.totalEarned += gain;
            state.totalEarnedAllTime += gain;
            showToast(`💸 +${formatNumber(gain)} NEON!`, 'success');
            break;
        }
        case 'skin':
            state.currentSkin = item.skin;
            state.purchasedItems.push(item.id);
            applySkin(item.skin);
            showToast(`🎨 Скин "${item.name}" применён!`, 'success');
            break;
        default:
            state.purchasedItems.push(item.id);
            showToast(`✅ "${item.name}" куплено навсегда!`, 'success');
    }

    checkAchievements();
    updateUI();
    renderShop();
    saveGame();
}

function buyResearch(id) {
    const r = RESEARCH.find(r => r.id === id);
    if (!r || state.completedResearch.includes(id)) return;
    if (state.balance < r.price) { playSound('error'); showToast('❌ Недостаточно NEON', 'error'); return; }
    state.balance -= r.price;
    state.completedResearch.push(id);
    playSound('buy');
    showToast(`🔬 ${r.name} изучено!`, 'success');
    checkAchievements();
    renderResearch();
    updateUI();
    saveGame();
}

function claimQuest(id) {
    const q = QUESTS.find(q => q.id === id);
    if (!q || !state.completedQuests.includes(id) || state.claimedQuests.includes(id)) return;
    state.claimedQuests.push(id);
    state.balance += q.reward;
    state.totalEarnedAllTime += q.reward;
    playSound('achievement');
    showToast(`🎁 +${formatNumber(q.reward)} NEON за квест!`, 'success');
    renderQuests();
    updateUI();
    saveGame();
}

function upgradeCompany() {
    const cost = state.companyLevel * 50000;
    if (state.balance < cost) { playSound('error'); showToast('❌ Недостаточно NEON', 'error'); return; }
    state.balance -= cost;
    state.companyLevel++;
    playSound('buy');
    showToast(`🏢 Компания улучшена до уровня ${state.companyLevel}!`, 'success');
    checkAchievements();
    updateUI();
    saveGame();
}

function applySkin(skin) {
    const btn = el.clickBtn;
    if (!btn) return;
    btn.style.borderColor = '';
    btn.style.boxShadow = '';
    if (el.cryptoIcon) el.cryptoIcon.style.filter = '';
    switch (skin) {
        case 'gold': btn.style.borderColor = '#ffaa00'; btn.style.boxShadow = '0 0 50px #ffaa00, 0 0 100px #ff8800'; break;
        case 'red': btn.style.borderColor = '#ff0033'; btn.style.boxShadow = '0 0 50px #ff0033, 0 0 100px #ff0055'; break;
        case 'green':
            btn.style.borderColor = '#00ff44'; btn.style.boxShadow = '0 0 50px #00ff44, 0 0 100px #00cc33';
            if (el.cryptoIcon) el.cryptoIcon.style.filter = 'drop-shadow(0 0 25px #00ff44) drop-shadow(0 0 50px #00cc33)';
            break;
        case 'rainbow': btn.style.borderColor = '#ff00ff'; btn.style.boxShadow = '0 0 50px #ff00ff, 0 0 100px #00ffff, 0 0 150px #ffaa00'; break;
    }
}

// ========== КАЗИНО ==========
function spinCasino() {
    const bet = currentBet === 'max' ? Math.floor(state.balance * 0.1) : currentBet;
    if (bet <= 0 || state.balance < bet) { playSound('error'); showToast('❌ Недостаточно NEON', 'error'); return; }
    state.balance -= bet;
    el.spinBtn.disabled = true;
    el.casinoSlots.classList.add('spinning');
    const symbols = ['🍒', '🍋', '🍇', '⭐', '💎', '🔔'];
    let spins = 0;
    const interval = setInterval(() => {
        el.casinoSlots.textContent = `${symbols[Math.floor(Math.random() * 6)]} ${symbols[Math.floor(Math.random() * 6)]} ${symbols[Math.floor(Math.random() * 6)]}`;
        spins++;
        if (spins > 15) { clearInterval(interval); el.casinoSlots.classList.remove('spinning'); finishSpin(bet); }
    }, 80);
}
function finishSpin(bet) {
    const symbols = ['🍒', '🍋', '🍇', '⭐', '💎', '🔔'];
    const s1 = symbols[Math.floor(Math.random() * 6)];
    const s2 = symbols[Math.floor(Math.random() * 6)];
    const s3 = symbols[Math.floor(Math.random() * 6)];
    el.casinoSlots.textContent = `${s1} ${s2} ${s3}`;
    let win = 0, msg = '';
    if (s1 === s2 && s2 === s3) {
        if (s1 === '💎') { win = bet * 10; msg = `💎 ДЖЕКПОТ! +${formatNumber(win)} NEON`; playSound('jackpot'); }
        else { win = bet * 5; msg = `🎉 Три подряд! +${formatNumber(win)} NEON`; playSound('jackpot'); }
    } else if (s1 === s2 || s2 === s3 || s1 === s3) {
        win = bet * 2; msg = `✨ Пара! +${formatNumber(win)} NEON`; playSound('achievement');
    } else { msg = `😢 -${formatNumber(bet)} NEON`; playSound('error'); }
    if (win > 0) { state.balance += win; state.totalEarnedAllTime += win; }
    el.casinoResult.textContent = msg;
    el.casinoResult.style.color = win > 0 ? '#00ff88' : '#ff4444';
    el.spinBtn.disabled = false;
    updateUI();
    saveGame();
}

// ========== ЕЖЕДНЕВКА ==========
function claimDaily() {
    const now = Date.now();
    const last = state.lastDailyClaim;
    const dayMs = 24 * 60 * 60 * 1000;
    if (now - last < dayMs) { showToast('⏳ Награда ещё не готова', 'error'); return; }
    const streak = (last > 0 && now - last < dayMs * 2) ? state.dailyStreak + 1 : 1;
    state.dailyStreak = streak;
    state.lastDailyClaim = now;
    const reward = 1000 * streak * (1 + state.prestigeLevel * 0.5);
    state.balance += reward;
    state.totalEarnedAllTime += reward;
    playSound('achievement');
    showToast(`🎁 День ${streak}! +${formatNumber(reward)} NEON`, 'success');
    updateUI();
    saveGame();
}

// ========== ПРЕСТИЖ ==========
function getPrestigeCores() {
    if (state.balance < 50000) return 0;
    return Math.floor(Math.pow(state.balance / 50000, 0.5));
}
function doPrestige() {
    if (state.balance < 50000) { showToast('Нужно минимум 50 000 NEON', 'error'); playSound('error'); return; }
    if (!confirm(`Сбросить прогресс и получить ${getPrestigeCores().toFixed(0)} ядер?\n\n+${(getPrestigeCores() * 25).toFixed(0)}% к доходу навсегда.`)) return;
    const cores = getPrestigeCores();
    state.prestigePoints += cores;
    state.prestigeLevel += 1;
    state.balance = 0;
    state.totalClicks = 0;
    state.clickUpgrades.forEach(u => u.owned = 0);
    state.farms.forEach(f => f.owned = 0);
    state.workers.forEach(w => w.owned = 0);
    state.buildings.forEach(b => b.owned = 0);
    state.companyLevel = 1;
    playSound('prestige');
    showToast(`✦ Престиж! Уровень ${state.prestigeLevel}, +${(cores * 25).toFixed(0)}% дохода`, 'prestige');
    checkAchievements();
    updateUI();
    saveGame();
}

// ========== ПИТОМЕЦ ==========
function feedPet() {
    const cost = 500;
    if (state.balance < cost) { showToast('❌ Нужно 500 NEON', 'error'); playSound('error'); return; }
    state.balance -= cost;
    state.petFed++;
    state.lastPetFeed = Date.now();
    el.pet.classList.add('happy');
    setTimeout(() => el.pet.classList.remove('happy'), 1000);
    showToast('🤖 Питомец доволен! +50% к доходу на 60 сек', 'success');
    playSound('buy');
    updateUI();
    saveGame();
}

// ========== МИНИ-ИГРА ПУЛЬС ==========
let pulseTimeout = null;
let pulseActive = false;
function spawnPulse() {
    if (pulseActive || !el.pulseGame) return;
    pulseActive = true;
    const maxX = window.innerWidth - 90;
    const maxY = window.innerHeight - 90;
    el.pulseGame.style.left = Math.random() * maxX + 'px';
    el.pulseGame.style.top = Math.random() * maxY + 'px';
    el.pulseGame.classList.remove('hidden');
    const life = 1500 + Math.random() * 1500;
    pulseTimeout = setTimeout(() => {
        if (pulseActive) {
            el.pulseGame.classList.add('hidden');
            pulseActive = false;
        }
    }, life);
}
function catchPulse() {
    if (!pulseActive) return;
    clearTimeout(pulseTimeout);
    el.pulseGame.classList.add('hidden');
    pulseActive = false;
    const bonus = Math.max(100, Math.floor(state.balance * 0.05));
    state.balance += bonus;
    state.totalEarnedAllTime += bonus;
    showToast(`⚡ Пульс пойман! +${formatNumber(bonus)} NEON`, 'success');
    playSound('jackpot');
    updateUI();
}

// ========== СЛУЧАЙНЫЕ СОБЫТИЯ ==========
let eventTimeout = null;
let currentEvent = null;
function spawnEvent() {
    if (currentEvent) return;
    const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
    currentEvent = ev;
    if (!el.eventBanner) return;
    el.eventIcon.textContent = ev.icon;
    el.eventText.textContent = ev.text;
    el.eventBanner.classList.remove('hidden');
    clearTimeout(eventTimeout);
    eventTimeout = setTimeout(() => {
        el.eventBanner.classList.add('hidden');
        currentEvent = null;
    }, 6000);
}
function claimEvent() {
    if (!currentEvent) return;
    currentEvent.action(state);
    showToast(`${currentEvent.icon} ${currentEvent.text}`, currentEvent.id === 'hackers' ? 'error' : 'success');
    playSound('buy');
    el.eventBanner.classList.add('hidden');
    currentEvent = null;
    updateUI();
    saveGame();
}

// ========== СОХРАНЕНИЕ ==========
function saveGame() {
    try { state.lastSave = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(state)); }
    catch (e) { console.warn('Save failed', e); }
}
function loadGame() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        const saved = JSON.parse(raw);
        const def = getDefaultState();
        state = { ...def, ...saved };
        state.clickUpgrades = def.clickUpgrades.map(d => {
            const s = (saved.clickUpgrades || []).find(u => u.id === d.id);
            return s ? { ...d, owned: s.owned } : d;
        });
        state.farms = def.farms.map(d => {
            const s = (saved.farms || []).find(f => f.id === d.id);
            return s ? { ...d, owned: s.owned } : d;
        });
        state.workers = def.workers.map(d => {
            const s = (saved.workers || []).find(w => w.id === d.id);
            return s ? { ...d, owned: s.owned } : d;
        });
        state.buildings = def.buildings.map(d => {
            const s = (saved.buildings || []).find(b => b.id === d.id);
            return s ? { ...d, owned: s.owned } : d;
        });
        state.settings = { ...def.settings, ...(saved.settings || {}) };
        state.achievements = saved.achievements || [];
        state.purchasedItems = saved.purchasedItems || [];
        state.activeBoosts = (saved.activeBoosts || []).filter(b => b.endTime > Date.now());
        state.completedResearch = saved.completedResearch || [];
        state.completedQuests = saved.completedQuests || [];
        state.claimedQuests = saved.claimedQuests || [];
        state.currentSkin = saved.currentSkin || 'default';

        const now = Date.now();
        const offlineMax = state.purchasedItems.includes('offlineMaster') ? 8 : 2;
        const offlineTime = Math.min(now - (saved.lastSave || now), offlineMax * 60 * 60 * 1000);
        if (offlineTime > 60000) {
            const earn = (getPerSecond() * offlineTime) / 1000;
            if (earn > 0) {
                state.balance += earn;
                state.totalEarned += earn;
                state.totalEarnedAllTime += earn;
                setTimeout(() => showToast(`💤 Оффлайн: +${formatNumber(earn)} NEON за ${formatTime(offlineTime)}`, 'success'), 600);
            }
        }
        if (state.currentSkin) setTimeout(() => applySkin(state.currentSkin), 100);
        return true;
    } catch (e) { console.warn('Load failed', e); return false; }
}

// ========== ФОН ==========
let particles = [];
let bgCtx = null;
function initBgCanvas() {
    if (!el.bgCanvas) return;
    bgCtx = el.bgCanvas.getContext('2d');
    resizeBg();
    window.addEventListener('resize', resizeBg);
    spawnParticles(window.innerWidth < 800 ? 30 : 60);
    animateBg();
}
function resizeBg() {
    if (!el.bgCanvas) return;
    el.bgCanvas.width = window.innerWidth;
    el.bgCanvas.height = window.innerHeight;
}
function spawnParticles(n) {
    particles = [];
    for (let i = 0; i < n; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            r: Math.random() * 2 + 0.5,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            color: Math.random() > 0.5 ? '#00ffff' : '#ff00ff',
            alpha: Math.random() * 0.5 + 0.2,
        });
    }
}
function animateBg() {
    if (!bgCtx) return;
    if (!state.settings.bgParticles) { bgCtx.clearRect(0, 0, el.bgCanvas.width, el.bgCanvas.height); requestAnimationFrame(animateBg); return; }
    bgCtx.clearRect(0, 0, el.bgCanvas.width, el.bgCanvas.height);
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 140) {
                bgCtx.beginPath();
                bgCtx.strokeStyle = `rgba(0, 255, 255, ${0.15 * (1 - dist / 140)})`;
                bgCtx.lineWidth = 0.5;
                bgCtx.moveTo(particles[i].x, particles[i].y);
                bgCtx.lineTo(particles[j].x, particles[j].y);
                bgCtx.stroke();
            }
        }
    }
    particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > el.bgCanvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > el.bgCanvas.height) p.vy *= -1;
        bgCtx.beginPath();
        bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        bgCtx.fillStyle = p.color;
        bgCtx.globalAlpha = p.alpha;
        bgCtx.fill();
        bgCtx.globalAlpha = 1;
    });
    requestAnimationFrame(animateBg);
}

// ========== ТАБЫ ==========
function initTabs() {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            const tc = document.getElementById('tab-' + tab.dataset.tab);
            if (tc) tc.classList.add('active');
            if (tab.dataset.tab === 'achievements') renderAchievements();
            if (tab.dataset.tab === 'stats') renderStats();
            if (tab.dataset.tab === 'shop') renderShop();
            if (tab.dataset.tab === 'research') renderResearch();
            if (tab.dataset.tab === 'quests') renderQuests();
            if (tab.dataset.tab === 'company') { updateWorkersList(); updateBuildingsList(); updateCompanyHeader(); }
        });
    });
    document.querySelectorAll('.shop-cat').forEach(cat => {
        cat.addEventListener('click', () => {
            document.querySelectorAll('.shop-cat').forEach(c => c.classList.remove('active'));
            cat.classList.add('active');
            currentShopCat = cat.dataset.cat;
            renderShop();
        });
    });
    document.querySelectorAll('.casino-bet').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.casino-bet').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentBet = btn.dataset.bet === 'max' ? 'max' : parseInt(btn.dataset.bet);
            if (el.betAmount) el.betAmount.textContent = currentBet === 'max' ? 'MAX' : formatNumber(currentBet);
        });
    });
}

// ========== НАСТРОЙКИ ==========
function initSettings() {
    const soundToggle = document.getElementById('soundToggle');
    const bgToggle = document.getElementById('bgToggle');
    const autoSaveToggle = document.getElementById('autoSaveToggle');
    if (soundToggle) { soundToggle.checked = state.settings.sound; soundToggle.addEventListener('change', () => { state.settings.sound = soundToggle.checked; saveGame(); }); }
    if (bgToggle) { bgToggle.checked = state.settings.bgParticles; bgToggle.addEventListener('change', () => { state.settings.bgParticles = bgToggle.checked; saveGame(); }); }
    if (autoSaveToggle) { autoSaveToggle.checked = state.settings.autoSave; autoSaveToggle.addEventListener('change', () => { state.settings.autoSave = autoSaveToggle.checked; saveGame(); }); }
    document.getElementById('hardResetBtn')?.addEventListener('click', () => {
        if (confirm('Полностью сбросить игру?')) {
            localStorage.removeItem(SAVE_KEY);
            location.reload();
        }
    });
    document.getElementById('exportBtn')?.addEventListener('click', () => {
        const data = btoa(JSON.stringify(state));
        if (navigator.clipboard) navigator.clipboard.writeText(data).then(() => showToast('📤 Скопировано', 'success'));
        else prompt('Скопируй:', data);
    });
    document.getElementById('importBtn')?.addEventListener('click', () => {
        const data = prompt('Вставь код:');
        if (!data) return;
        try {
            const parsed = atob(data);
            JSON.parse(parsed);
            localStorage.setItem(SAVE_KEY, parsed);
            showToast('📥 Загружено, перезагрузка...', 'success');
            setTimeout(() => location.reload(), 800);
        } catch (e) { showToast('❌ Неверный код', 'error'); }
    });
}

// ========== UI ==========
function updateStatsUI() {
    if (el.balance) el.balance.textContent = formatNumber(state.balance);
    if (el.clickValue) el.clickValue.textContent = formatNumber(getClickPower());
    if (el.perSecond) el.perSecond.textContent = formatNumber(getPerSecond());
    if (el.totalClicks) el.totalClicks.textContent = formatNumber(state.totalClicks);
    if (el.prestigeBonus) el.prestigeBonus.textContent = '×' + getPrestigeMultiplier().toFixed(2);
    if (el.prestigeLevel) el.prestigeLevel.textContent = state.prestigeLevel;
}
function updateCompanyHeader() {
    if (!el.companyLevel) return;
    el.companyLevel.textContent = state.companyLevel;
    el.companyBonus.textContent = '+' + ((getCompanyMultiplier() - 1) * 100).toFixed(1) + '%';
    const cost = state.companyLevel * 50000;
    el.upgradeCompanyBtn.disabled = state.balance < cost;
    el.upgradeCompanyBtn.textContent = `УЛУЧШИТЬ (${formatNumber(cost)})`;
}
function updateBoostsBar() {
    if (!el.activeBoostsBar) return;
    el.activeBoostsBar.innerHTML = '';
    const now = Date.now();
    state.activeBoosts.filter(b => b.endTime > now).forEach(b => {
        const left = Math.ceil((b.endTime - now) / 1000);
        const div = document.createElement('div');
        div.className = 'active-boost';
        div.textContent = `x${b.multiplier} ${left}с`;
        el.activeBoostsBar.appendChild(div);
    });
}
function updateDaily() {
    if (!el.dailyStreak) return;
    el.dailyStreak.textContent = state.dailyStreak;
    const ready = Date.now() - state.lastDailyClaim >= 24 * 60 * 60 * 1000;
    el.dailyClaimBtn.disabled = !ready;
    el.dailyClaimBtn.textContent = ready ? 'ЗАБРАТЬ НАГРАДУ' : '⏳ ЧЕРЕЗ 24Ч';
}
function updateUI() {
    updateStatsUI();

    const icons = ['💎', '💠', '🔷', '🔶', '🌟', '🏆'];
    const idx = Math.min(icons.length - 1, Math.floor(Math.log10(Math.max(1, state.balance)) / 2));
    if (el.cryptoIcon) el.cryptoIcon.textContent = icons[idx] || '💎';

    updateUpgradeList(state.clickUpgrades, el.clickUpgrades);
    updateUpgradeList(state.farms, el.farmUpgrades);
    updateWorkersList();
    updateBuildingsList();
    updateCompanyHeader();
    updateBoostsBar();
    updateDaily();

    if (el.pLevel) {
        el.pLevel.textContent = state.prestigeLevel;
        el.pMultiplier.textContent = '×' + getPrestigeMultiplier().toFixed(2);
        el.pCores.textContent = getPrestigeCores().toFixed(0);
        const can = state.balance >= 50000;
        el.prestigeBtn.disabled = !can;
        el.prestigeBtn.textContent = can ? `ПРЕСТИЖ (+${getPrestigeCores().toFixed(0)} ядер)` : `НУЖНО ${formatNumber(50000)} NEON`;
    }

    // Автозавершение квестов
    QUESTS.forEach(q => {
        if (!state.completedQuests.includes(q.id) && q.check(state) >= q.target) {
            state.completedQuests.push(q.id);
            showToast(`📜 Квест "${q.name}" выполнен!`, 'achievement');
            renderQuests();
        }
    });

    // Магазин
    if (document.getElementById('tab-shop')?.classList.contains('active') && el.shopList) {
        el.shopList.querySelectorAll('.shop-buy-btn').forEach(btn => {
            const item = SHOP_ITEMS.find(i => i.id === btn.dataset.id);
            if (!item) return;
            const owned = state.purchasedItems.includes(item.id);
            const isTimed = item.type === 'timedBoost' || item.type === 'clickBoost';
            const isInstant = item.type === 'instantCash';
            if (!owned || isTimed || isInstant) btn.disabled = state.balance < item.price;
        });
    }
    // Наука
    if (document.getElementById('tab-research')?.classList.contains('active') && el.researchList) {
        el.researchList.querySelectorAll('.buy-btn').forEach(btn => {
            const r = RESEARCH.find(r => r.id === btn.dataset.id);
            if (r && !state.completedResearch.includes(r.id)) btn.disabled = state.balance < r.price;
        });
    }
}

// ========== ГЛАВНЫЙ ОБРАБОТЧИК (делегирование) ==========
function initGlobalHandlers() {
    document.body.addEventListener('click', (e) => {
        const t = e.target;

        // Улучшения клика / фермы / здания
        const buyBtn = t.closest('.buy-btn');
        if (buyBtn && !buyBtn.disabled) {
            const type = buyBtn.dataset.type;
            const id = buyBtn.dataset.id;
            if (type === 'click' || type === 'farm') { buyUpgrade(id, type); return; }
            if (type === 'building') { buyBuilding(id); return; }
            // Наука
            if (buyBtn.dataset.buyResearch) { buyResearch(id); return; }
        }

        // Работники
        const workerBtn = t.closest('.worker-btn');
        if (workerBtn && !workerBtn.disabled) { hireWorker(workerBtn.dataset.id); return; }

        // Магазин
        const shopBtn = t.closest('.shop-buy-btn');
        if (shopBtn && !shopBtn.disabled) { buyShopItem(shopBtn.dataset.id); return; }

        // Квесты
        const questBtn = t.closest('.quest-claim-btn');
        if (questBtn && !questBtn.disabled) { claimQuest(questBtn.dataset.id); return; }

        // Питомец
        if (t.closest('#pet')) { feedPet(); return; }

        // Пульс
        if (t.closest('#pulseGame')) { catchPulse(); return; }

        // Событие
        if (t.closest('#eventBtn')) { claimEvent(); return; }
    });
}

// ========== ИГРОВОЙ ЦИКЛ ==========
let lastTick = Date.now();
let saveTimer = 0;
let autoClickTimer = 0;
let uiTimer = 0;
let eventSpawnTimer = 0;
let pulseSpawnTimer = 0;

function gameLoop() {
    const now = Date.now();
    const dt = (now - lastTick) / 1000;
    lastTick = now;

    const ps = getPerSecond();
    if (ps > 0) {
        const gain = ps * dt;
        state.balance += gain;
        state.totalEarned += gain;
        state.totalEarnedAllTime += gain;
    }
    state.playTime += dt * 1000;

    // Комбо сбрасывается если долго не кликали
    if (now - state.lastClickAt > 800 && state.combo > 0) {
        state.combo = 0;
        updateComboUI();
    }

    if (state.purchasedItems.includes('autoClicker')) {
        autoClickTimer += dt * 1000;
        if (autoClickTimer >= 1000) {
            autoClickTimer = 0;
            const power = getClickPower();
            state.balance += power;
            state.totalClicks++;
            state.totalEarned += power;
            state.totalEarnedAllTime += power;
        }
    }

    state.activeBoosts = state.activeBoosts.filter(b => b.endTime > now);

    // Случайные события
    eventSpawnTimer += dt * 1000;
    if (eventSpawnTimer > 30000 && !currentEvent) { eventSpawnTimer = 0; spawnEvent(); }

    // Пульс-мини-игра
    pulseSpawnTimer += dt * 1000;
    if (pulseSpawnTimer > 15000 && !pulseActive) { pulseSpawnTimer = 0; spawnPulse(); }

    saveTimer += dt * 1000;
    if (saveTimer > 1000) { checkAchievements(); saveTimer = 0; }

    uiTimer += dt * 1000;
    if (uiTimer > 100) { uiTimer = 0; updateUI(); }

    requestAnimationFrame(gameLoop);
}

// ========== ИНИЦИАЛИЗАЦИЯ ==========
function init() {
    cacheDOM();
    loadGame();
    initBgCanvas();
    initTabs();
    initSettings();
    initGlobalHandlers();

    // Создаём карточки
    buildUpgradeList(state.clickUpgrades, el.clickUpgrades, 'click');
    buildUpgradeList(state.farms, el.farmUpgrades, 'farm');
    buildWorkersList();
    buildBuildingsList();
    renderShop();
    renderResearch();
    renderQuests();
    renderAchievements();
    renderStats();
    updateUI();

    // Прямые обработчики для критичных кнопок
    if (el.clickBtn) el.clickBtn.addEventListener('click', mine);
    if (el.spinBtn) el.spinBtn.addEventListener('click', spinCasino);
    if (el.dailyClaimBtn) el.dailyClaimBtn.addEventListener('click', claimDaily);
    if (el.upgradeCompanyBtn) el.upgradeCompanyBtn.addEventListener('click', upgradeCompany);
    if (el.prestigeBtn) el.prestigeBtn.addEventListener('click', doPrestige);

    setInterval(() => { if (state.settings.autoSave) saveGame(); }, SAVE_INTERVAL);
    window.addEventListener('beforeunload', saveGame);

    lastTick = Date.now();
    requestAnimationFrame(gameLoop);

    setTimeout(() => {
        if (state.totalClicks === 0 && state.prestigeLevel === 0) {
            showToast('⛏️ Добро пожаловать в NEON MINER!', 'success');
            setTimeout(() => showToast('Кликай, покупай, строй империю!', 'success'), 1500);
        }
    }, 600);
}

document.addEventListener('DOMContentLoaded', init);