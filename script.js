/**
 * LIFE CLOCK – script.js
 * The Passage of Time
 *
 * Features:
 *  - Real-time age counter (years, months, days, hours, minutes, seconds)
 *  - Total lived calculations
 *  - Life progress (80-year lifespan)
 *  - Psychological impact messages
 *  - Milestone tracker
 *  - Auto-rotating motivational quotes
 *  - Sound toggle (Web Audio API)
 *  - Reflection Mode
 *  - LocalStorage persistence
 */

'use strict';

// ══════════════════════════════════════════════════════════════════
// QUOTES
// ══════════════════════════════════════════════════════════════════
const QUOTES = [
    { text: "The two most powerful warriors are patience and time.", author: "Leo Tolstoy" },
    { text: "It's not that we have a short time to live, but that we waste a lot of it.", author: "Seneca" },
    { text: "You may delay, but time will not.", author: "Benjamin Franklin" },
    { text: "The bad news is time flies. The good news is you're the pilot.", author: "Michael Altshuler" },
    { text: "Time is what we want most, but what we use worst.", author: "William Penn" },
    { text: "Lost time is never found again.", author: "Benjamin Franklin" },
    { text: "The key is not to prioritize what's on your schedule, but to schedule your priorities.", author: "Stephen Covey" },
    { text: "Death is not the greatest loss in life. The greatest loss is what dies inside us while we live.", author: "Norman Cousins" },
    { text: "Do not wait. The time will never be just right.", author: "Napoleon Hill" },
    { text: "An inch of time cannot be bought with an inch of gold.", author: "Chinese Proverb" },
    { text: "We are not given a short life but we make it short.", author: "Seneca" },
    { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
    { text: "Memento mori: remember that you will die. Now: what will you do today?", author: "Stoic Wisdom" },
    { text: "Someday is not a day of the week.", author: "Denise Brennan-Nelson" },
    { text: "How we spend our days is, of course, how we spend our lives.", author: "Annie Dillard" },
    { text: "The fear of death follows from the fear of life. A man who lives fully is prepared to die at any time.", author: "Mark Twain" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Time is the most valuable thing a man can spend.", author: "Theophrastus" },
    { text: "In the end, it is not the years in your life that count. It's the life in your years.", author: "Abraham Lincoln" },
    { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
];

// ══════════════════════════════════════════════════════════════════
// MILESTONES
// ══════════════════════════════════════════════════════════════════
const MILESTONES = [
    {
        id: 'thousand-days',
        icon: '🔟',
        name: '10,000 Days',
        desc: 'Ten thousand sunrises lived',
        check: (data) => data.totalDays >= 10000,
        detail: (data) => `You reached 10,000 days on ${getDayReachedDate(data.birthMs, 10000 * 86400000)}`,
    },
    {
        id: 'twenty-years',
        icon: '🎯',
        name: '20 Years',
        desc: 'Two full decades of existence',
        check: (data) => data.exactYears >= 20,
        detail: (data) => `You crossed 20 years ${data.exactYears >= 20 ? formatAgo(data.birthMs, 20 * 365.25 * 86400000) : '—'}`,
    },
    {
        id: 'billion-seconds',
        icon: '💫',
        name: '1 Billion Seconds',
        desc: '1,000,000,000 heartbeats of time',
        check: (data) => data.totalSecondsLived >= 1_000_000_000,
        detail: (data) => `You reached 1 billion seconds at age ~31.7 years`,
    },
    {
        id: 'half-life',
        icon: '⏳',
        name: 'Half-Life',
        desc: '40 years – the halfway point',
        check: (data) => data.exactYears >= 40,
        detail: (data) => `You have crossed the midpoint of an 80-year life`,
    },
    {
        id: 'fifteen-thousand-days',
        icon: '🌟',
        name: '15,000 Days',
        desc: 'Fifteen thousand days of experience',
        check: (data) => data.totalDays >= 15000,
        detail: (data) => `15,000 days of memories, lessons, and moments`,
    },
    {
        id: 'two-billion-minutes',
        icon: '🚀',
        name: '2 Billion Minutes',
        desc: '2,000,000,000 minutes of life',
        check: (data) => data.totalMinutesLived >= 2_000_000_000,
        detail: () => `Roughly age 3,800+ years — the cosmic milestone`,
    },
];

// ══════════════════════════════════════════════════════════════════
// DOM REFERENCES
// ══════════════════════════════════════════════════════════════════
const dom = {
    birthdateInput: document.getElementById('birthdateInput'),
    birthtimeInput: document.getElementById('birthtimeInput'),
    startBtn: document.getElementById('startBtn'),
    inputSection: document.getElementById('inputSection'),
    clockDashboard: document.getElementById('clockDashboard'),
    resetBtn: document.getElementById('resetBtn'),
    // Exact age
    ageYears: document.getElementById('ageYears'),
    ageMonths: document.getElementById('ageMonths'),
    ageDays: document.getElementById('ageDays'),
    ageHours: document.getElementById('ageHours'),
    ageMinutes: document.getElementById('ageMinutes'),
    ageSeconds: document.getElementById('ageSeconds'),
    // Totals
    totalYears: document.getElementById('totalYears'),
    totalMonths: document.getElementById('totalMonths'),
    totalWeeks: document.getElementById('totalWeeks'),
    totalDays: document.getElementById('totalDays'),
    totalHours: document.getElementById('totalHours'),
    totalMinutes: document.getElementById('totalMinutes'),
    totalSeconds: document.getElementById('totalSeconds'),
    // Progress
    ringProgress: document.getElementById('ringProgress'),
    lifePercent: document.getElementById('lifePercent'),
    barPercent: document.getElementById('barPercent'),
    progressBarFill: document.getElementById('progressBarFill'),
    progressBarMarker: document.getElementById('progressBarMarker'),
    remainDays: document.getElementById('remainDays'),
    remainWeeks: document.getElementById('remainWeeks'),
    remainYears: document.getElementById('remainYears'),
    remainSeconds: document.getElementById('remainSeconds'),
    // Impact
    impactPercent: document.getElementById('impactPercent'),
    impactDaysLeft: document.getElementById('impactDaysLeft'),
    impactMoments: document.getElementById('impactMoments'),
    // Milestones
    milestonesGrid: document.getElementById('milestonesGrid'),
    // Quotes
    quoteText: document.getElementById('quoteText'),
    quoteAuthor: document.getElementById('quoteAuthor'),
    quoteDots: document.getElementById('quoteDots'),
    // Sound
    soundToggle: document.getElementById('soundToggle'),
    soundIcon: document.getElementById('soundIcon'),
    // Reflection
    reflectionBtn: document.getElementById('reflectionBtn'),
    reflectionOverlay: document.getElementById('reflectionOverlay'),
    exitReflection: document.getElementById('exitReflection'),
    reflectionSeconds: document.getElementById('reflectionSeconds'),
    reflectionQuote: document.getElementById('reflectionQuote'),
};

// ══════════════════════════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════════════════════════
let birthMs = null; // timestamp of birth
let clockInterval = null;
let quoteInterval = null;
let currentQuote = 0;
let soundEnabled = false;
let audioCtx = null;
let tickNodeSource = null;
let RING_CIRC = 2 * Math.PI * 90; // matches SVG r=90

// ══════════════════════════════════════════════════════════════════
// UTILITY HELPERS
// ══════════════════════════════════════════════════════════════════

/** Format large number with commas */
function fmt(n) {
    return Math.floor(n).toLocaleString();
}

/** Format decimal to 4 places */
function fmtDec(n, places = 4) {
    return parseFloat(n.toFixed(places)).toLocaleString();
}

/** Get formatted date when a duration milestone will be/was reached */
function getDayReachedDate(birthTimestamp, msDuration) {
    const d = new Date(birthTimestamp + msDuration);
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

/** "x years ago" or "in x years" */
function formatAgo(birthTs, msDuration) {
    const dateMs = birthTs + msDuration;
    const nowMs = Date.now();
    const diffDays = Math.abs(Math.floor((nowMs - dateMs) / 86400000));
    if (nowMs > dateMs) return `${diffDays} days ago`;
    return `in ${diffDays} days`;
}

// ══════════════════════════════════════════════════════════════════
// CORE CALCULATION
// ══════════════════════════════════════════════════════════════════

/**
 * Calculate exact age components and totals from birth timestamp.
 * Returns an object with all time metrics.
 */
function calculateAge(birthTimestamp) {
    const now = new Date();
    const birth = new Date(birthTimestamp);
    const nowMs = now.getTime();
    const diffMs = nowMs - birthTimestamp;

    // ─ Total lived (precise) ─────────────────────────
    const totalSecondsLived = diffMs / 1000;
    const totalMinutesLived = totalSecondsLived / 60;
    const totalHoursLived = totalMinutesLived / 60;
    const totalDaysLived = totalHoursLived / 24;
    const totalWeeksLived = totalDaysLived / 7;
    const totalMonthsLived = totalDaysLived / 30.4375;
    const totalYearsLived = totalDaysLived / 365.25;

    // ─ Exact age (component display) ─────────────────
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();

    // Day carry
    if (days < 0) {
        months--;
        // Days in previous month
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
    }
    // Month carry
    if (months < 0) {
        years--;
        months += 12;
    }

    // Hours, minutes, seconds within the current day count
    const todayBirthMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), birth.getHours(), birth.getMinutes(), birth.getSeconds()).getTime();
    const dayElapsed = nowMs - todayBirthMs;
    const secInDay = dayElapsed >= 0 ? Math.floor(dayElapsed / 1000) : Math.floor((86400000 + dayElapsed) / 1000);

    const hours = Math.floor(secInDay / 3600);
    const minutes = Math.floor((secInDay % 3600) / 60);
    const seconds = secInDay % 60;

    return {
        // Exact display
        exactYears: years,
        exactMonths: months,
        exactDays: days,
        exactHours: hours,
        exactMinutes: minutes,
        exactSeconds: seconds,
        // Totals
        totalSecondsLived,
        totalMinutesLived,
        totalHoursLived,
        totalDaysLived,
        totalWeeksLived,
        totalMonthsLived,
        totalYearsLived,
        // Convenience
        totalDays: Math.floor(totalDaysLived),
        birthMs: birthTimestamp,
    };
}

// ══════════════════════════════════════════════════════════════════
// DISPLAY UPDATE – called every second
// ══════════════════════════════════════════════════════════════════
function updateDisplay() {
    const data = calculateAge(birthMs);

    // ─ Exact age ─────────────────────────────────────
    dom.ageYears.textContent = fmt(data.exactYears);
    dom.ageMonths.textContent = data.exactMonths;
    dom.ageDays.textContent = data.exactDays;
    dom.ageHours.textContent = data.exactHours;
    dom.ageMinutes.textContent = data.exactMinutes;
    dom.ageSeconds.textContent = data.exactSeconds;

    // ─ Totals ─────────────────────────────────────────
    dom.totalYears.textContent = fmtDec(data.totalYearsLived, 4);
    dom.totalMonths.textContent = fmt(data.totalMonthsLived);
    dom.totalWeeks.textContent = fmt(data.totalWeeksLived);
    dom.totalDays.textContent = fmt(data.totalDaysLived);
    dom.totalHours.textContent = fmt(data.totalHoursLived);
    dom.totalMinutes.textContent = fmt(data.totalMinutesLived);
    dom.totalSeconds.textContent = fmt(data.totalSecondsLived);

    // ─ Life progress (80-year lifespan) ───────────────
    const LIFESPAN_SECONDS = 80 * 365.25 * 24 * 3600;
    const rawPct = Math.min((data.totalSecondsLived / LIFESPAN_SECONDS) * 100, 100);
    const pct = rawPct.toFixed(2);

    // Ring (SVG stroke-dashoffset)
    const dashOffset = RING_CIRC - (rawPct / 100) * RING_CIRC;
    dom.ringProgress.style.strokeDasharray = RING_CIRC;
    dom.ringProgress.style.strokeDashoffset = dashOffset;
    dom.lifePercent.textContent = `${pct}%`;

    // Bar
    const barPct = Math.min(rawPct, 100);
    dom.progressBarFill.style.width = `${barPct}%`;
    dom.progressBarMarker.style.left = `${barPct}%`;
    dom.barPercent.textContent = `${pct}%`;

    // Remaining
    const secRemain = Math.max(LIFESPAN_SECONDS - data.totalSecondsLived, 0);
    const daysRemain = secRemain / 86400;
    const weeksRemain = daysRemain / 7;
    const yearsRemain = daysRemain / 365.25;

    dom.remainDays.textContent = fmt(daysRemain);
    dom.remainWeeks.textContent = fmt(weeksRemain);
    dom.remainYears.textContent = fmtDec(yearsRemain, 2);
    dom.remainSeconds.textContent = fmt(secRemain);

    // ─ Psychological impact ────────────────────────────
    dom.impactPercent.innerHTML = `You have lived <strong>${pct}%</strong> of an average human life.`;
    dom.impactDaysLeft.innerHTML = `If you live to 80, you have approximately <strong>${fmt(daysRemain)} days</strong> remaining.`;
    dom.impactMoments.innerHTML = `You have <strong>${fmt(data.totalSecondsLived)}</strong> unrepeatable moments behind you.`;

    // ─ Milestones ─────────────────────────────────────
    updateMilestones(data);

    // ─ Reflection mode live update ────────────────────
    if (!dom.reflectionOverlay.classList.contains('hidden')) {
        dom.reflectionSeconds.textContent = fmt(data.totalSecondsLived);
    }

    // ─ Ticking sound ──────────────────────────────────
    if (soundEnabled) playTick();
}

// ══════════════════════════════════════════════════════════════════
// MILESTONES
// ══════════════════════════════════════════════════════════════════
function buildMilestonesGrid() {
    dom.milestonesGrid.innerHTML = '';
    MILESTONES.forEach((ms) => {
        const badge = document.createElement('div');
        badge.className = 'milestone-badge';
        badge.id = `ms-${ms.id}`;
        badge.innerHTML = `
      <div class="milestone-icon">${ms.icon}</div>
      <div class="milestone-info">
        <div class="milestone-name">${ms.name}</div>
        <div class="milestone-value">${ms.desc}</div>
      </div>
      <div class="milestone-status">—</div>
    `;
        dom.milestonesGrid.appendChild(badge);
    });
}

function updateMilestones(data) {
    MILESTONES.forEach((ms) => {
        const badge = document.getElementById(`ms-${ms.id}`);
        if (!badge) return;
        const status = badge.querySelector('.milestone-status');
        const info = badge.querySelector('.milestone-value');
        const achieved = ms.check(data);
        if (achieved) {
            badge.classList.add('achieved');
            status.textContent = '✓ REACHED';
            info.textContent = ms.detail(data);
        } else {
            badge.classList.remove('achieved');
            status.textContent = 'Pending';
            info.textContent = ms.desc;
        }
    });
}

// ══════════════════════════════════════════════════════════════════
// QUOTES
// ══════════════════════════════════════════════════════════════════
function buildQuoteDots() {
    dom.quoteDots.innerHTML = '';
    QUOTES.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.className = `quote-dot${i === 0 ? ' active' : ''}`;
        dot.setAttribute('aria-label', `Quote ${i + 1}`);
        dot.addEventListener('click', () => showQuote(i));
        dom.quoteDots.appendChild(dot);
    });
}

function showQuote(index, animate = false) {
    const q = QUOTES[index];
    if (animate) {
        dom.quoteText.classList.add('quote-fade-out');
        dom.quoteAuthor.classList.add('quote-fade-out');
        setTimeout(() => {
            dom.quoteText.textContent = `"${q.text}"`;
            dom.quoteAuthor.textContent = `— ${q.author}`;
            dom.quoteText.classList.remove('quote-fade-out');
            dom.quoteAuthor.classList.remove('quote-fade-out');
        }, 350);
    } else {
        dom.quoteText.textContent = `"${q.text}"`;
        dom.quoteAuthor.textContent = `— ${q.author}`;
    }
    // Update dots
    document.querySelectorAll('.quote-dot').forEach((d, i) => {
        d.classList.toggle('active', i === index);
    });
    // Update reflection quote
    dom.reflectionQuote.textContent = `"${q.text}" — ${q.author}`;
    currentQuote = index;
}

function nextQuote() {
    const next = (currentQuote + 1) % QUOTES.length;
    showQuote(next, true);
}

function startQuoteRotation() {
    // Seed: pick a random start
    currentQuote = Math.floor(Math.random() * QUOTES.length);
    showQuote(currentQuote);
    quoteInterval = setInterval(nextQuote, 10000);
}

// ══════════════════════════════════════════════════════════════════
// SOUND (Web Audio API – generated tick)
// ══════════════════════════════════════════════════════════════════
function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

function playTick() {
    try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.04);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.06);
    } catch (e) {
        // Graceful degradation if audio not available
    }
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    dom.soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    dom.soundToggle.title = soundEnabled ? 'Mute ticking' : 'Enable ticking';
    if (soundEnabled) {
        // Resume context if it was suspended
        try { getAudioContext().resume(); } catch (e) { }
    }
}

// ══════════════════════════════════════════════════════════════════
// REFLECTION MODE
// ══════════════════════════════════════════════════════════════════
function enterReflection() {
    // Update reflection values immediately
    if (birthMs) {
        const data = calculateAge(birthMs);
        dom.reflectionSeconds.textContent = fmt(data.totalSecondsLived);
    }
    dom.reflectionQuote.textContent = `"${QUOTES[currentQuote].text}" — ${QUOTES[currentQuote].author}`;
    dom.reflectionOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function exitReflection() {
    dom.reflectionOverlay.classList.add('hidden');
    document.body.style.overflow = '';
}

// ══════════════════════════════════════════════════════════════════
// CLOCK START / STOP
// ══════════════════════════════════════════════════════════════════
function startClock() {
    // Immediate update, then every second
    updateDisplay();
    clockInterval = setInterval(updateDisplay, 1000);
}

function stopClock() {
    if (clockInterval) {
        clearInterval(clockInterval);
        clockInterval = null;
    }
    if (quoteInterval) {
        clearInterval(quoteInterval);
        quoteInterval = null;
    }
}

// ══════════════════════════════════════════════════════════════════
// SHOW DASHBOARD
// ══════════════════════════════════════════════════════════════════
function showDashboard() {
    dom.inputSection.classList.add('hidden');
    dom.clockDashboard.classList.remove('hidden');
    buildMilestonesGrid();
    buildQuoteDots();
    startQuoteRotation();
    startClock();
}

// ══════════════════════════════════════════════════════════════════
// LOCALSTORAGE
// ══════════════════════════════════════════════════════════════════
const LS_KEY_DATE = 'lifeclock_birthdate';
const LS_KEY_TIME = 'lifeclock_birthtime';

function saveToStorage(date, time) {
    localStorage.setItem(LS_KEY_DATE, date);
    localStorage.setItem(LS_KEY_TIME, time || '00:00');
}

function loadFromStorage() {
    return {
        date: localStorage.getItem(LS_KEY_DATE),
        time: localStorage.getItem(LS_KEY_TIME) || '00:00',
    };
}

function clearStorage() {
    localStorage.removeItem(LS_KEY_DATE);
    localStorage.removeItem(LS_KEY_TIME);
}

// ══════════════════════════════════════════════════════════════════
// PARSE BIRTH TIMESTAMP FROM DATE + TIME STRINGS
// ══════════════════════════════════════════════════════════════════
function parseBirthMs(dateStr, timeStr) {
    // dateStr: "YYYY-MM-DD", timeStr: "HH:MM"
    const [year, month, day] = dateStr.split('-').map(Number);
    const [hour, minute] = (timeStr || '00:00').split(':').map(Number);
    return new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
}

// ══════════════════════════════════════════════════════════════════
// EVENT: START BUTTON
// ══════════════════════════════════════════════════════════════════
dom.startBtn.addEventListener('click', () => {
    const dateVal = dom.birthdateInput.value;
    const timeVal = dom.birthtimeInput.value || '00:00';

    if (!dateVal) {
        dom.birthdateInput.focus();
        dom.birthdateInput.style.borderColor = 'var(--accent-pink)';
        dom.birthdateInput.style.boxShadow = '0 0 0 3px rgba(255,45,107,0.2)';
        setTimeout(() => {
            dom.birthdateInput.style.borderColor = '';
            dom.birthdateInput.style.boxShadow = '';
        }, 2000);
        return;
    }

    const ms = parseBirthMs(dateVal, timeVal);
    if (ms >= Date.now()) {
        alert('Your birthdate must be in the past!');
        return;
    }

    birthMs = ms;
    saveToStorage(dateVal, timeVal);
    showDashboard();
});

// ══════════════════════════════════════════════════════════════════
// EVENT: RESET BUTTON
// ══════════════════════════════════════════════════════════════════
dom.resetBtn.addEventListener('click', () => {
    stopClock();
    clearStorage();
    birthMs = null;
    dom.clockDashboard.classList.add('hidden');
    dom.inputSection.classList.remove('hidden');
    dom.birthdateInput.value = '';
    dom.birthtimeInput.value = '00:00';
});

// ══════════════════════════════════════════════════════════════════
// EVENT: SOUND TOGGLE
// ══════════════════════════════════════════════════════════════════
dom.soundToggle.addEventListener('click', toggleSound);

// ══════════════════════════════════════════════════════════════════
// EVENT: REFLECTION MODE
// ══════════════════════════════════════════════════════════════════
dom.reflectionBtn.addEventListener('click', () => {
    if (birthMs === null) return; // No clock running
    enterReflection();
});

dom.exitReflection.addEventListener('click', exitReflection);

// ESC to exit reflection
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !dom.reflectionOverlay.classList.contains('hidden')) {
        exitReflection();
    }
});

// ══════════════════════════════════════════════════════════════════
// INIT – Auto-load from LocalStorage
// ══════════════════════════════════════════════════════════════════
(function init() {
    const saved = loadFromStorage();
    if (saved.date) {
        // Pre-fill inputs
        dom.birthdateInput.value = saved.date;
        dom.birthtimeInput.value = saved.time;

        const ms = parseBirthMs(saved.date, saved.time);
        if (ms < Date.now()) {
            birthMs = ms;
            showDashboard();
        }
    }

    // Set today as max date for birthdate input
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dom.birthdateInput.setAttribute('max', `${yyyy}-${mm}-${dd}`);
})();
