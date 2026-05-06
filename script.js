// Simple calculator logic with click + keyboard support
const displayEl = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');

let current = '0';

function updateDisplay() {
  displayEl.textContent = current;
}

function appendValue(val) {
  if (current === '0' && val !== '.') {
    current = val;
    return;
  }
  // prevent multiple dots in a single number chunk
  if (val === '.') {
    // split by operators to check the last number
    const parts = current.split(/[\+\-\*\/]/);
    if (parts[parts.length - 1].includes('.')) return;
  }
  current += val;
}

function deleteLast() {
  if (current.length <= 1) {
    current = '0';
  } else {
    current = current.slice(0, -1);
  }
}

function allClear() {
  current = '0';
}

function applyPercent() {
  // apply percent to the last number
  const re = /([0-9.]+)$/
  const m = current.match(re);
  if (m) {
    const num = parseFloat(m[1]);
    const percent = (num / 100).toString();
    current = current.slice(0, m.index) + percent;
  }
}

function sanitizeExpression(expr) {
  // allow only digits, operators, parentheses, decimal point and spaces
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) return null;
  return expr;
}

function evaluateExpression() {
  const expr = sanitizeExpression(current);
  if (expr === null) {
    current = 'Error';
    return;
  }
  try {
    // Use Function to evaluate safely-ish after sanitization
    // Replace unicode minus and multiply/divide symbols if any
    const normalized = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    const result = Function(`"use strict"; return (${normalized})`)();
    // handle NaN/Infinity
    if (typeof result === 'number' && isFinite(result)) {
      current = String(result);
    } else {
      current = 'Error';
    }
  } catch (e) {
    current = 'Error';
  }
}

buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.value;
    const action = btn.dataset.action;

    if (action === 'all-clear') {
      allClear();
    } else if (action === 'delete') {
      deleteLast();
    } else if (action === 'percent') {
      applyPercent();
    } else if (action === 'equals') {
      evaluateExpression();
    } else if (val) {
      // normalize operator symbols from button labels if needed
      appendValue(val);
    }
    updateDisplay();
  });
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  const key = e.key;
  if ((/^[0-9]$/).test(key)) {
    appendValue(key);
  } else if (key === '.') {
    appendValue('.');
  } else if (key === 'Enter' || key === '=') {
    e.preventDefault();
    evaluateExpression();
  } else if (key === 'Backspace') {
    deleteLast();
  } else if (key === 'Escape') {
    allClear();
  } else if (['+','-','*','/','(',')'].includes(key)) {
    appendValue(key);
  }
  updateDisplay();
});

// initialize
updateDisplay();
