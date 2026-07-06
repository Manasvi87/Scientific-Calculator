const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const buttons = document.querySelectorAll("button");

let expression = "";

function updateDisplay() {
  expressionEl.textContent = expression || "";
  resultEl.textContent = expression || "0";
}

function addValue(value) {
  expression += value;
  updateDisplay();
}

function clearCalculator() {
  expression = "";
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  updateDisplay();
}

function addFunction(func) {
  expression += `${func}(`;
  updateDisplay();
}

function closeOpenBrackets(value) {
  const open = (value.match(/\(/g) || []).length;
  const close = (value.match(/\)/g) || []).length;
  return value + ")".repeat(Math.max(0, open - close));
}

function calculate() {
  if (!expression) return;

  try {
    let mathExpression = closeOpenBrackets(expression);

    mathExpression = mathExpression
      .replaceAll("π", "PI")
      .replaceAll("^", "**")
      .replace(/\be\b/g, "E");

    const sin = value => Math.sin(value * Math.PI / 180);
    const cos = value => Math.cos(value * Math.PI / 180);
    const tan = value => Math.tan(value * Math.PI / 180);
    const log = value => Math.log10(value);
    const ln = value => Math.log(value);
    const sqrt = value => Math.sqrt(value);
    const PI = Math.PI;
    const E = Math.E;

    const answer = Function(
      "sin", "cos", "tan", "log", "ln", "sqrt", "PI", "E",
      `"use strict"; return (${mathExpression})`
    )(sin, cos, tan, log, ln, sqrt, PI, E);

    if (!Number.isFinite(answer)) {
      resultEl.textContent = "Error";
      return;
    }

    expression = Number.isInteger(answer)
      ? answer.toString()
      : Number(answer.toFixed(8)).toString();

    updateDisplay();
  } catch {
    resultEl.textContent = "Error";
  }
}

function handleButton(button) {
  const value = button.dataset.value;
  const action = button.dataset.action;
  const func = button.dataset.func;

  if (value) addValue(value);
  if (func) addFunction(func);

  if (action === "clear") clearCalculator();
  if (action === "delete") deleteLast();
  if (action === "equals") calculate();
  if (action === "sqrt") addFunction("sqrt");
  if (action === "square") addValue("^2");
  if (action === "pi") addValue("π");
  if (action === "e") addValue("e");
  if (action === "percent") addValue("/100");
}

buttons.forEach(button => {
  button.addEventListener("click", () => {
    handleButton(button);
  });
});

function findButtonByKey(key) {
  return document.querySelector(`[data-key="${CSS.escape(key)}"]`);
}

document.addEventListener("keydown", event => {
  const key = event.key;

  const acceptedKeys = [
    "0", "1", "2", "3", "4", "5", "6", "7", "8", "9",
    "+", "-", "*", "/", ".", "(", ")", "^", "%",
    "Enter", "Backspace", "Escape"
  ];

  if (!acceptedKeys.includes(key)) return;

  event.preventDefault();

  const button = findButtonByKey(key);

  if (button) {
    button.classList.add("pressed");
    handleButton(button);
  }
});

document.addEventListener("keyup", event => {
  const button = findButtonByKey(event.key);

  if (button) {
    button.classList.remove("pressed");
  }
});

updateDisplay();