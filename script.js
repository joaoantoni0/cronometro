// ============================================================
//   DARK FANTASY TOOLS — script.js
// ============================================================

/* ── Partículas de fundo ──────────────────────────────────── */
(function spawnParticles() {
  const container = document.getElementById('particles');
  const colors = ['#c8a227', '#8b0000', '#7c4dff', '#00e5ff'];

  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');

    const size   = Math.random() > 0.5 ? 3 : 2;
    const left   = Math.random() * 100;
    const delay  = Math.random() * 12;
    const dur    = 8 + Math.random() * 12;
    const dx     = (Math.random() - 0.5) * 80;
    const color  = colors[Math.floor(Math.random() * colors.length)];

    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${left}%;
      bottom:-10px;
      background:${color};
      animation-duration:${dur}s;
      animation-delay:${delay}s;
      --dx:${dx}px;
      box-shadow: 0 0 4px ${color};
    `;
    container.appendChild(p);
  }
})();


/* ── Navegação por abas ───────────────────────────────────── */
const tabBtns  = document.querySelectorAll('.tab-btn');
const panels   = document.querySelectorAll('.panel');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;

    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    panels.forEach(p => {
      p.classList.toggle('hidden', p.id !== target);
    });
  });
});


/* ── CRONÔMETRO ───────────────────────────────────────────── */
const timeDisplay = document.getElementById('timeDisplay');
const msDisplay   = document.getElementById('msDisplay');
const startBtn    = document.getElementById('startBtn');
const lapBtn      = document.getElementById('lapBtn');
const resetBtn    = document.getElementById('resetBtn');
const lapsList    = document.getElementById('lapsList');
const lapsTitle   = document.getElementById('lapsTitle');

let swRunning  = false;
let swStart    = 0;
let swElapsed  = 0;
let swInterval = null;
let lapCount   = 0;
let lapStart   = 0;

function formatTime(ms) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

function formatMs(ms) {
  return '.' + String(ms % 1000).padStart(3, '0');
}

function updateDisplay(ms) {
  timeDisplay.textContent = formatTime(ms);
  msDisplay.textContent   = formatMs(ms);
}

function swTick() {
  const now = Date.now();
  swElapsed = (swStart ? now - swStart : 0) + (swStart ? 0 : swElapsed);
  updateDisplay(swElapsed);
}

startBtn.addEventListener('click', () => {
  if (!swRunning) {
    // Iniciar
    swRunning = true;
    swStart   = Date.now() - swElapsed;
    swInterval = setInterval(() => {
      swElapsed = Date.now() - swStart;
      updateDisplay(swElapsed);
    }, 16);

    startBtn.textContent = '⏸ PAUSE';
    startBtn.classList.remove('btn-green');
    startBtn.classList.add('btn-yellow');
    lapBtn.disabled = false;
  } else {
    // Pausar
    swRunning = false;
    clearInterval(swInterval);
    swInterval = null;

    startBtn.textContent = '▶ START';
    startBtn.classList.remove('btn-yellow');
    startBtn.classList.add('btn-green');
  }
});

lapBtn.addEventListener('click', () => {
  if (!swRunning) return;
  lapCount++;

  const lapTime = swElapsed - lapStart;
  lapStart = swElapsed;

  lapsTitle.style.display = 'block';

  const li = document.createElement('li');
  li.innerHTML = `
    <span class="lap-num">#${String(lapCount).padStart(2,'0')}</span>
    <span class="lap-time">${formatTime(lapTime)}${formatMs(lapTime)}</span>
    <span class="lap-total" style="color:#5a3a70;font-size:17px">${formatTime(swElapsed)}</span>
  `;
  lapsList.insertBefore(li, lapsList.firstChild);

  // Retirar destaque do anterior
  const items = lapsList.querySelectorAll('li');
  items.forEach((el, i) => {
    el.style.color = i === 0 ? 'var(--gold)' : '';
  });
});

resetBtn.addEventListener('click', () => {
  swRunning = false;
  clearInterval(swInterval);
  swInterval = null;

  swElapsed = 0;
  swStart   = 0;
  lapCount  = 0;
  lapStart  = 0;

  updateDisplay(0);
  lapsList.innerHTML = '';
  lapsTitle.style.display = 'none';

  startBtn.textContent = '▶ START';
  startBtn.classList.remove('btn-yellow');
  startBtn.classList.add('btn-green');
  lapBtn.disabled = true;
});


/* ── CALCULADORA ──────────────────────────────────────────── */
const calcExpression = document.getElementById('calcExpression');
const calcResult     = document.getElementById('calcResult');
const calcBtns       = document.querySelectorAll('.calc-btn');

let currentVal   = '0';
let previousVal  = '';
let operator     = null;
let waitingNext  = false;
let justEqualed  = false;

function updateCalcDisplay() {
  // Limita exibição
  let display = currentVal;
  if (display.length > 12) {
    const num = parseFloat(display);
    if (!isNaN(num)) {
      display = num.toExponential(4);
    }
  }
  calcResult.textContent = display;
}

function setExpression(txt) {
  calcExpression.textContent = txt || '\u00A0';
}

function flashResult() {
  calcResult.classList.add('flash');
  setTimeout(() => calcResult.classList.remove('flash'), 300);
}

function applyOperator(prev, op, curr) {
  const a = parseFloat(prev);
  const b = parseFloat(curr);
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? 'ERROR' : a / b;
    default:  return b;
  }
}

function cleanNumber(n) {
  if (n === 'ERROR') return 'ERROR';
  const s = String(n);
  // Remove trailing zeros after decimal
  if (s.includes('.')) {
    return s.replace(/\.?0+$/, '');
  }
  return s;
}

calcBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    const val    = btn.dataset.val;

    // Remove destaque de operador anterior
    document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active-op'));

    switch (action) {

      case 'num':
        if (waitingNext || justEqualed) {
          currentVal  = val;
          waitingNext = false;
          justEqualed = false;
        } else {
          currentVal = currentVal === '0' ? val : currentVal + val;
        }
        updateCalcDisplay();
        break;

      case 'dot':
        if (waitingNext) {
          currentVal  = '0.';
          waitingNext = false;
        } else if (!currentVal.includes('.')) {
          currentVal += '.';
        }
        updateCalcDisplay();
        break;

      case 'op':
        btn.classList.add('active-op');
        if (operator && !waitingNext) {
          // Encadear operações
          const result = applyOperator(previousVal, operator, currentVal);
          if (result === 'ERROR') {
            currentVal = 'ERROR';
            setExpression('');
            operator    = null;
            previousVal = '';
            updateCalcDisplay();
            break;
          }
          currentVal  = cleanNumber(result);
          previousVal = currentVal;
          setExpression(`${previousVal} ${val}`);
        } else {
          previousVal = currentVal;
          setExpression(`${currentVal} ${val}`);
        }
        operator    = val;
        waitingNext = true;
        justEqualed = false;
        updateCalcDisplay();
        break;

      case 'equals':
        if (operator && previousVal !== '') {
          const expr = `${previousVal} ${operator} ${currentVal}`;
          const result = applyOperator(previousVal, operator, currentVal);
          if (result === 'ERROR') {
            currentVal = 'ERROR';
            setExpression(expr + ' =');
          } else {
            currentVal = cleanNumber(result);
            setExpression(expr + ' =');
          }
          operator    = null;
          previousVal = '';
          waitingNext = false;
          justEqualed = true;
          flashResult();
          updateCalcDisplay();
        }
        break;

      case 'clear':
        currentVal   = '0';
        previousVal  = '';
        operator     = null;
        waitingNext  = false;
        justEqualed  = false;
        setExpression('');
        updateCalcDisplay();
        break;

      case 'sign':
        if (currentVal !== '0' && currentVal !== 'ERROR') {
          currentVal = currentVal.startsWith('-')
            ? currentVal.slice(1)
            : '-' + currentVal;
          updateCalcDisplay();
        }
        break;

      case 'percent':
        if (currentVal !== 'ERROR') {
          currentVal = cleanNumber(parseFloat(currentVal) / 100);
          updateCalcDisplay();
        }
        break;
    }
  });
});

// ── Suporte ao teclado na calculadora ───────────────────────
document.addEventListener('keydown', e => {
  // Só ativa se a aba da calculadora estiver visível
  if (document.getElementById('calculator').classList.contains('hidden')) return;

  const key = e.key;
  if ('0123456789'.includes(key)) {
    document.querySelector(`.calc-btn[data-val="${key}"]`)?.click();
  } else if (key === '.') {
    document.querySelector('.calc-btn[data-action="dot"]')?.click();
  } else if (key === '+') {
    document.querySelector('.calc-btn[data-val="+"]')?.click();
  } else if (key === '-') {
    document.querySelector('.calc-btn[data-val="−"]')?.click();
  } else if (key === '*') {
    document.querySelector('.calc-btn[data-val="×"]')?.click();
  } else if (key === '/') {
    e.preventDefault();
    document.querySelector('.calc-btn[data-val="÷"]')?.click();
  } else if (key === 'Enter' || key === '=') {
    document.querySelector('.calc-btn[data-action="equals"]')?.click();
  } else if (key === 'Escape' || key === 'c' || key === 'C') {
    document.querySelector('.calc-btn[data-action="clear"]')?.click();
  } else if (key === 'Backspace') {
    // Apaga último dígito
    if (currentVal.length > 1 && !waitingNext) {
      currentVal = currentVal.slice(0, -1) || '0';
    } else {
      currentVal = '0';
    }
    updateCalcDisplay();
  }
});
