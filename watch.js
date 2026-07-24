// ===== 상태 =====
let battery = 100;
const MAX_ALARMS = 3;
let alarms = []; // { id, h, m, s, rung }
let nextId = 1;

// ===== DOM 참조 =====
const batteryFill = document.getElementById('batteryFill');
const batteryIcon = document.querySelector('.watch__battery-icon');
const batteryLabel = document.getElementById('batteryLabel');
const watchScreen = document.getElementById('watchScreen');
const watchCase = document.querySelector('.watch__case');
const clockTime = document.getElementById('clockTime');
const clockDate = document.getElementById('clockDate');
const watchAlert = document.getElementById('watchAlert');

const alarmForm = document.getElementById('alarmForm');
const alarmHour = document.getElementById('alarmHour');
const alarmMinute = document.getElementById('alarmMinute');
const alarmSecond = document.getElementById('alarmSecond');
const alarmMsg = document.getElementById('alarmMsg');
const alarmList = document.getElementById('alarmList');
const alarmCount = document.getElementById('alarmCount');

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

function pad2(n) {
  return String(n).padStart(2, '0');
}

// ===== FR1 : 배터리 =====
function renderBattery() {
  batteryFill.style.width = battery + '%';
  batteryLabel.textContent = battery + '%';
  batteryIcon.classList.toggle('watch__battery-icon--low', battery <= 20 && battery > 0);
}

// ===== FR2 : 방전 시 화면 검은색 =====
function renderDeadState(isDead) {
  watchScreen.classList.toggle('watch__screen--dead', isDead);
}

// ===== 시계 표시 =====
function renderClock(now) {
  const hh = pad2(now.getHours());
  const mm = pad2(now.getMinutes());
  const ss = pad2(now.getSeconds());
  clockTime.textContent = `${hh}:${mm}:${ss}`;
  clockDate.textContent = `${now.getMonth() + 1}월 ${now.getDate()}일 (${DAY_NAMES[now.getDay()]})`;
}

// ===== FR3 : 알람 목록 렌더링 =====
function renderAlarms() {
  alarmCount.textContent = `(${alarms.length}/${MAX_ALARMS})`;

  if (alarms.length === 0) {
    alarmList.innerHTML = '<li class="watch__alarm-empty">등록된 알람이 없습니다</li>';
    return;
  }

  alarmList.innerHTML = '';
  alarms
    .slice()
    .sort((a, b) => (a.h - b.h) || (a.m - b.m) || (a.s - b.s))
    .forEach((alarm) => {
      const li = document.createElement('li');
      li.className = 'watch__alarm-item' + (alarm.rung ? ' watch__alarm-item--rung' : '');
      li.innerHTML = `
        <span class="watch__alarm-time">${pad2(alarm.h)}:${pad2(alarm.m)}:${pad2(alarm.s)}</span>
        ${alarm.rung ? '<span class="watch__alarm-status">울림</span>' : ''}
        <button class="watch__alarm-remove" type="button" data-id="${alarm.id}" aria-label="알람 삭제">×</button>
      `;
      alarmList.appendChild(li);
    });
}

alarmForm.addEventListener('submit', (e) => {
  e.preventDefault();
  alarmMsg.textContent = '';

  if (alarms.length >= MAX_ALARMS) {
    alarmMsg.textContent = '알람은 최대 3개까지 등록할 수 있습니다.';
    return;
  }

  const h = Number(alarmHour.value);
  const m = Number(alarmMinute.value);
  const s = Number(alarmSecond.value);

  if (
    Number.isNaN(h) || Number.isNaN(m) || Number.isNaN(s) ||
    h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59
  ) {
    alarmMsg.textContent = '시/분/초 범위를 확인해주세요.';
    return;
  }

  alarms.push({ id: nextId++, h, m, s, rung: false });
  renderAlarms();
  alarmForm.reset();
});

alarmList.addEventListener('click', (e) => {
  const btn = e.target.closest('.watch__alarm-remove');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  alarms = alarms.filter((a) => a.id !== id);
  renderAlarms();
});

// ===== FR4 (추가 기능) : 알람 시각 도달 시 화면 깜빡임 알림 =====
function checkAlarms(now) {
  const hh = now.getHours();
  const mm = now.getMinutes();
  const ss = now.getSeconds();

  alarms.forEach((alarm) => {
    if (!alarm.rung && alarm.h === hh && alarm.m === mm && alarm.s === ss) {
      alarm.rung = true;
      triggerAlarm(alarm);
    }
  });
}

function triggerAlarm(alarm) {
  renderAlarms();
  watchAlert.textContent = `⏰ 알람 ${pad2(alarm.h)}:${pad2(alarm.m)}:${pad2(alarm.s)}`;
  watchAlert.classList.add('watch__alert--show');
  watchCase.classList.add('watch__case--flash');

  setTimeout(() => {
    watchAlert.classList.remove('watch__alert--show');
    watchCase.classList.remove('watch__case--flash');
  }, 4000);
}

// ===== 매초 실행 =====
function tick() {
  if (battery > 0) {
    battery -= 1;
    if (battery < 0) battery = 0;
  }
  renderBattery();

  const isDead = battery <= 0;
  renderDeadState(isDead);

  if (isDead) return; // FR2: 방전 시 시간 표시하지 않음

  const now = new Date();
  renderClock(now);
  checkAlarms(now);
}

renderBattery();
renderClock(new Date());
renderAlarms();
setInterval(tick, 1000);
