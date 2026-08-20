/* =========================================================
   ADDING MACHINE — Calculator
   script.js
   ========================================================= */

const displayEl = document.getElementById("display");
const expressionEl = document.getElementById("expression");
const tapeEl = document.getElementById("tape");
const keypadEl = document.getElementById("keypad");

const state = {
  current: "0",
  previous: null,
  operator: null,
  waitingForNewInput: false,
};

const OP_SYMBOLS = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
};

function updateDisplay() {
  displayEl.textContent = formatNumber(state.current);

  if (state.operator && state.previous !== null) {
    expressionEl.textContent = `${formatNumber(state.previous)} ${OP_SYMBOLS[state.operator]}`;
  } else {
    expressionEl.textContent = "\u00A0";
  }
}

function formatNumber(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "Error";
  // Keep it readable: trim floating point noise, cap displayed length
  const rounded = Math.round(num * 1e9) / 1e9;
  const str = rounded.toString();
  if (str.length > 14) return num.toExponential(6);
  return str;
}

function inputDigit(digit) {
  if (state.waitingForNewInput) {
    state.current = digit;
    state.waitingForNewInput = false;
  } else {
    state.current = state.current === "0" ? digit : state.current + digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (state.waitingForNewInput) {
    state.current = "0.";
    state.waitingForNewInput = false;
    updateDisplay();
    return;
  }
  if (!state.current.includes(".")) {
    state.current += ".";
    updateDisplay();
  }
}

function clearAll() {
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.waitingForNewInput = false;
  updateDisplay();
}

function toggleSign() {
  if (state.current === "0") return;
  state.current = state.current.startsWith("-")
    ? state.current.slice(1)
    : "-" + state.current;
  updateDisplay();
}

function inputPercent() {
  state.current = String(Number(state.current) / 100);
  updateDisplay();
}

function compute(a, b, operator) {
  switch (operator) {
    case "add": return a + b;
    case "subtract": return a - b;
    case "multiply": return a * b;
    case "divide": return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function chooseOperator(operator) {
  if (state.operator && !state.waitingForNewInput) {
    const result = compute(state.previous, Number(state.current), state.operator);
    state.current = String(result);
    state.previous = result;
  } else {
    state.previous = Number(state.current);
  }
  state.operator = operator;
  state.waitingForNewInput = true;
  updateDisplay();
}

function equals() {
  if (state.operator === null || state.previous === null) return;

  const a = state.previous;
  const b = Number(state.current);
  const result = compute(a, b, state.operator);

  logToTape(`${formatNumber(a)} ${OP_SYMBOLS[state.operator]} ${formatNumber(b)} = ${formatNumber(result)}`);

  state.current = String(result);
  state.previous = null;
  state.operator = null;
  state.waitingForNewInput = true;
  updateDisplay();
}

function logToTape(line) {
  const p = document.createElement("p");
  p.className = "tape-line";
  p.textContent = line;
  tapeEl.prepend(p);
}

// ---- Button clicks --------------------------------------------------
keypadEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".key");
  if (!btn) return;

  btn.classList.add("pressed");
  setTimeout(() => btn.classList.remove("pressed"), 100);

  if (btn.dataset.num !== undefined) {
    inputDigit(btn.dataset.num);
    return;
  }

  switch (btn.dataset.action) {
    case "clear": clearAll(); break;
    case "sign": toggleSign(); break;
    case "percent": inputPercent(); break;
    case "decimal": inputDecimal(); break;
    case "equals": equals(); break;
    case "add":
    case "subtract":
    case "multiply":
    case "divide":
      chooseOperator(btn.dataset.action);
      break;
  }
});

// ---- Keyboard support -------------------------------------------------
const KEY_MAP = {
  "+": "add",
  "-": "subtract",
  "*": "multiply",
  "/": "divide",
};

document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") {
    inputDigit(e.key);
    flashKey(`[data-num="${e.key}"]`);
    return;
  }
  if (e.key === ".") {
    inputDecimal();
    flashKey('[data-action="decimal"]');
    return;
  }
  if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    equals();
    flashKey('[data-action="equals"]');
    return;
  }
  if (e.key === "Escape") {
    clearAll();
    flashKey('[data-action="clear"]');
    return;
  }
  if (e.key === "Backspace") {
    state.current = state.current.length > 1 ? state.current.slice(0, -1) : "0";
    updateDisplay();
    return;
  }
  if (e.key === "%") {
    inputPercent();
    flashKey('[data-action="percent"]');
    return;
  }
  if (KEY_MAP[e.key]) {
    chooseOperator(KEY_MAP[e.key]);
    flashKey(`[data-action="${KEY_MAP[e.key]}"]`);
  }
});

function flashKey(selector) {
  const btn = keypadEl.querySelector(selector);
  if (!btn) return;
  btn.classList.add("pressed");
  setTimeout(() => btn.classList.remove("pressed"), 100);
}

// ---- Init -----------------------------------------------------------
updateDisplay();
