const navItems = document.querySelectorAll('.nav-item');
const toolViews = document.querySelectorAll('.tool-view');
const viewTitle = document.querySelector('#view-title');
const themeButton = document.querySelector('.theme-button');

const viewNames = {
  workspace: '工作台',
  text: '文字工具',
  unit: '單位換算',
  timer: '專注計時'
};

function openTool(toolId) {
  toolViews.forEach((view) => view.classList.toggle('is-active', view.id === toolId));
  navItems.forEach((item) => item.classList.toggle('is-active', item.dataset.tool === toolId));
  viewTitle.textContent = viewNames[toolId] || '工作台';
  document.body.classList.remove('menu-open');
}

navItems.forEach((item) => item.addEventListener('click', () => openTool(item.dataset.tool)));
document.querySelectorAll('[data-open-tool]').forEach((element) => {
  element.addEventListener('click', () => openTool(element.dataset.openTool));
});

document.querySelector('.menu-button').addEventListener('click', () => {
  document.body.classList.toggle('menu-open');
});

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.body.classList.add('dark');
  themeButton.setAttribute('aria-pressed', 'true');
}

themeButton.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  themeButton.setAttribute('aria-pressed', String(isDark));
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

const dateText = new Intl.DateTimeFormat('zh-TW', {
  year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date()).replaceAll('/', '.');
document.querySelector('#today-date').textContent = dateText;

const quickNote = document.querySelector('#quick-note');
quickNote.value = localStorage.getItem('quick-note') || '';
quickNote.addEventListener('input', () => {
  localStorage.setItem('quick-note', quickNote.value);
  document.querySelector('#note-state').textContent = '已自動儲存';
});
document.querySelector('#clear-note').addEventListener('click', () => {
  quickNote.value = '';
  localStorage.removeItem('quick-note');
  document.querySelector('#note-state').textContent = '已清除';
  quickNote.focus();
});

const textInput = document.querySelector('#text-input');
const textCount = document.querySelector('#text-result-count');

function updateTextCount() {
  textCount.textContent = `${textInput.value.length} 字`;
}

textInput.addEventListener('input', updateTextCount);
document.querySelectorAll('[data-text-action]').forEach((button) => {
  button.addEventListener('click', async () => {
    const action = button.dataset.textAction;
    if (action === 'trim') {
      textInput.value = textInput.value.replace(/[ \t]+/g, ' ').replace(/\n[\s\n]+/g, '\n').trim();
    } else if (action === 'upper') {
      textInput.value = textInput.value.toUpperCase();
    } else if (action === 'lower') {
      textInput.value = textInput.value.toLowerCase();
    } else if (action === 'reverse') {
      textInput.value = [...textInput.value].reverse().join('');
    } else if (action === 'copy') {
      await navigator.clipboard.writeText(textInput.value);
      button.textContent = '已複製';
      setTimeout(() => { button.textContent = '複製文字'; }, 1200);
    } else if (action === 'clear') {
      textInput.value = '';
      textInput.focus();
    }
    updateTextCount();
  });
});

const unitData = {
  length: {
    '公尺': 1,
    '公分': 0.01,
    '公里': 1000,
    '英吋': 0.0254,
    '英尺': 0.3048
  },
  weight: {
    '公斤': 1,
    '公克': 0.001,
    '磅': 0.45359237,
    '盎司': 0.028349523125
  },
  temperature: {
    '攝氏': 'c',
    '華氏': 'f',
    '克氏': 'k'
  }
};

const convertValue = document.querySelector('#convert-value');
const convertFrom = document.querySelector('#convert-from');
const convertTo = document.querySelector('#convert-to');
const convertOutput = document.querySelector('#convert-output');
let activeUnitCategory = 'length';

function fillUnits(category) {
  const units = Object.keys(unitData[category]);
  convertFrom.innerHTML = units.map((unit) => `<option>${unit}</option>`).join('');
  convertTo.innerHTML = units.map((unit) => `<option>${unit}</option>`).join('');
  convertTo.selectedIndex = category === 'length' ? 1 : units.length - 1;
  convertUnits();
}

function convertTemperature(value, from, to) {
  let celsius = value;
  if (from === '華氏') celsius = (value - 32) * 5 / 9;
  if (from === '克氏') celsius = value - 273.15;
  if (to === '華氏') return celsius * 9 / 5 + 32;
  if (to === '克氏') return celsius + 273.15;
  return celsius;
}

function formatResult(value) {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 6 }).format(value);
}

function convertUnits() {
  const value = Number(convertValue.value);
  const from = convertFrom.value;
  const to = convertTo.value;
  let result;
  if (activeUnitCategory === 'temperature') {
    result = convertTemperature(value, from, to);
  } else {
    result = value * unitData[activeUnitCategory][from] / unitData[activeUnitCategory][to];
  }
  convertOutput.textContent = `${formatResult(result)} ${to}`;
}

convertValue.addEventListener('input', convertUnits);
convertFrom.addEventListener('change', convertUnits);
convertTo.addEventListener('change', convertUnits);
document.querySelectorAll('.converter-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.converter-tab').forEach((item) => item.classList.remove('is-active'));
    tab.classList.add('is-active');
    activeUnitCategory = tab.dataset.category;
    fillUnits(activeUnitCategory);
  });
});
document.querySelector('#swap-units').addEventListener('click', () => {
  const previous = convertFrom.selectedIndex;
  convertFrom.selectedIndex = convertTo.selectedIndex;
  convertTo.selectedIndex = previous;
  convertUnits();
});
fillUnits('length');

const timerDisplay = document.querySelector('#timer-display');
const timerStatus = document.querySelector('#timer-status');
const timerMinutes = document.querySelector('#timer-minutes');
const timerStart = document.querySelector('#timer-start');
let timerSeconds = 25 * 60;
let timerInterval = null;

function renderTimer() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;
  timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSeconds = Math.max(1, Number(timerMinutes.value) || 25) * 60;
  timerStart.textContent = '開始';
  timerStatus.textContent = 'READY';
  renderTimer();
}

timerStart.addEventListener('click', () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerStart.textContent = '繼續';
    timerStatus.textContent = 'PAUSED';
    return;
  }
  if (timerSeconds <= 0) resetTimer();
  timerStart.textContent = '暫停';
  timerStatus.textContent = 'FOCUS';
  timerInterval = setInterval(() => {
    timerSeconds -= 1;
    renderTimer();
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerStatus.textContent = 'COMPLETE';
      timerStart.textContent = '重新開始';
    }
  }, 1000);
});

document.querySelector('#timer-reset').addEventListener('click', resetTimer);
timerMinutes.addEventListener('change', () => {
  if (!timerInterval) resetTimer();
});
renderTimer();
