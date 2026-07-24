// ===== 상태 =====
// users: 가입 완료된 회원 정보를 저장하는 배열. FR1 요구사항대로 DB 없이 배열만 사용합니다.
// 새로고침 시 초기화됩니다.
let users = [];

// 아이디 중복확인을 통과했는지 여부. 확인 후 아이디를 다시 수정하면 false로 초기화됩니다.
let idChecked = false;
let idCheckedValue = '';

// 비밀번호 규칙 5가지를 각각 검사하는 함수 모음.
// key는 HTML의 data-rule 값과 1:1로 대응됩니다.
const PASSWORD_RULES = {
  length: (pw) => pw.length >= 8 && pw.length <= 20,
  letter: (pw) => /[A-Za-z]/.test(pw),
  number: (pw) => /[0-9]/.test(pw),
  special: (pw) => /[!@#$%^&*]/.test(pw),
  space: (pw) => !/\s/.test(pw) && pw.length > 0,
};

// ===== DOM 참조 =====
const signupForm = document.getElementById('signupForm');
const userIdInput = document.getElementById('userId');
const checkIdBtn = document.getElementById('checkIdBtn');
const idMsg = document.getElementById('idMsg');

const userPwInput = document.getElementById('userPw');
const pwRuleItems = document.querySelectorAll('.signup__rule');

const userPwConfirmInput = document.getElementById('userPwConfirm');
const pwConfirmMsg = document.getElementById('pwConfirmMsg');

const submitMsg = document.getElementById('submitMsg');
const userList = document.getElementById('userList');
const userCount = document.getElementById('userCount');

/**
 * checkDuplicateId()
 * - FR2(아이디 중복 체크) 구현부. [중복확인] 버튼 클릭 시 실행됩니다.
 * - users 배열을 순회하며 동일한 id가 이미 존재하는지 확인합니다.
 * - 사용 가능하면 idChecked를 true로 표시하고, 이후 아이디를 수정하기 전까지
 *   이 값을 기억해 재확인 없이 가입할 수 있게 합니다.
 * - 아이디를 다시 수정하면(input 이벤트) idChecked가 false로 리셋되어 재확인을 요구합니다.
 */
function checkDuplicateId() {
  const id = userIdInput.value.trim();

  if (!id) {
    idMsg.textContent = '아이디를 입력해주세요.';
    idMsg.className = 'signup__msg signup__msg--error';
    return;
  }

  const isDuplicate = users.some((u) => u.id === id);

  if (isDuplicate) {
    idMsg.textContent = '이미 사용 중인 아이디입니다.';
    idMsg.className = 'signup__msg signup__msg--error';
    idChecked = false;
  } else {
    idMsg.textContent = '사용 가능한 아이디입니다.';
    idMsg.className = 'signup__msg signup__msg--ok';
    idChecked = true;
    idCheckedValue = id;
  }
}

/**
 * validatePassword(pw)
 * - FR3(비밀번호 규칙 검사) 구현부.
 * - PASSWORD_RULES에 정의된 5개 규칙을 각각 검사해 통과 여부를 화면에 반영합니다.
 * - 규칙을 통과한 li에는 'signup__rule--pass' 클래스를 붙여 체크 표시(✓)로 바꿉니다.
 * - 반환값: 5개 규칙을 모두 통과했는지 여부(boolean)
 */
function validatePassword(pw) {
  let allPass = true;

  pwRuleItems.forEach((li) => {
    const ruleKey = li.dataset.rule;
    const passed = PASSWORD_RULES[ruleKey](pw);
    li.classList.toggle('signup__rule--pass', passed);
    if (!passed) allPass = false;
  });

  return allPass;
}

/**
 * checkPasswordMatch()
 * - 비밀번호와 비밀번호 확인 입력값이 같은지 실시간으로 비교합니다.
 * - 반환값: 두 값이 같고 비어있지 않으면 true
 */
function checkPasswordMatch() {
  const pw = userPwInput.value;
  const confirm = userPwConfirmInput.value;

  if (!confirm) {
    pwConfirmMsg.textContent = '';
    return false;
  }

  if (pw === confirm) {
    pwConfirmMsg.textContent = '비밀번호가 일치합니다.';
    pwConfirmMsg.className = 'signup__msg signup__msg--ok';
    return true;
  }

  pwConfirmMsg.textContent = '비밀번호가 일치하지 않습니다.';
  pwConfirmMsg.className = 'signup__msg signup__msg--error';
  return false;
}

/**
 * registerUser(id, password)
 * - FR1(회원가입 → 배열 저장) 구현부.
 * - users 배열에 { id, password } 객체를 추가합니다.
 * - 실무에서는 비밀번호를 평문 저장하지 않지만, 이 과제는 DB 없이 배열 저장만
 *   요구하므로 암호화는 구현 범위에서 제외했습니다(문서의 '미구현 사항' 참고).
 */
function registerUser(id, password) {
  users.push({ id, password });
  renderUserList();
}

/**
 * renderUserList()
 * - 가입 현황 목록(ul#userList)을 users 배열 기준으로 다시 그립니다.
 * - 비밀번호는 목록에 노출하지 않고 아이디만 보여줍니다.
 */
function renderUserList() {
  userCount.textContent = `(${users.length}명)`;

  if (users.length === 0) {
    userList.innerHTML = '<li class="signup__user-empty">가입된 회원이 없습니다</li>';
    return;
  }

  userList.innerHTML = '';
  users.forEach((u) => {
    const li = document.createElement('li');
    li.className = 'signup__user-item';
    li.textContent = u.id;
    userList.appendChild(li);
  });
}

// ===== 이벤트 바인딩 =====

// [중복확인] 버튼 클릭 → checkDuplicateId 실행
checkIdBtn.addEventListener('click', checkDuplicateId);

// 아이디를 다시 입력하면 이전 중복확인 결과를 무효화(재확인 요구)
userIdInput.addEventListener('input', () => {
  if (idChecked && userIdInput.value.trim() !== idCheckedValue) {
    idChecked = false;
    idMsg.textContent = '아이디를 다시 입력했습니다. 중복확인을 다시 눌러주세요.';
    idMsg.className = 'signup__msg';
  }
});

// 비밀번호 입력할 때마다(input 이벤트) 실시간으로 규칙 검사 + 비밀번호 확인 재검증
userPwInput.addEventListener('input', () => {
  validatePassword(userPwInput.value);
  if (userPwConfirmInput.value) checkPasswordMatch();
});

// 비밀번호 확인 입력할 때마다 일치 여부 검사
userPwConfirmInput.addEventListener('input', checkPasswordMatch);

// 폼 제출(가입하기 버튼) → 전체 유효성 검사 후 registerUser 실행
signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  submitMsg.textContent = '';

  const id = userIdInput.value.trim();
  const pw = userPwInput.value;

  if (!id) {
    submitMsg.textContent = '아이디를 입력해주세요.';
    submitMsg.className = 'signup__msg signup__msg--submit signup__msg--error';
    return;
  }

  if (!idChecked || id !== idCheckedValue) {
    submitMsg.textContent = '아이디 중복확인을 먼저 진행해주세요.';
    submitMsg.className = 'signup__msg signup__msg--submit signup__msg--error';
    return;
  }

  if (!validatePassword(pw)) {
    submitMsg.textContent = '비밀번호 규칙을 모두 충족해주세요.';
    submitMsg.className = 'signup__msg signup__msg--submit signup__msg--error';
    return;
  }

  if (!checkPasswordMatch()) {
    submitMsg.textContent = '비밀번호 확인이 일치하지 않습니다.';
    submitMsg.className = 'signup__msg signup__msg--submit signup__msg--error';
    return;
  }

  registerUser(id, pw);

  submitMsg.textContent = `"${id}" 님, 가입이 완료되었습니다.`;
  submitMsg.className = 'signup__msg signup__msg--submit signup__msg--ok';

  signupForm.reset();
  pwRuleItems.forEach((li) => li.classList.remove('signup__rule--pass'));
  idChecked = false;
  idCheckedValue = '';
  idMsg.textContent = '';
});

// 초기 렌더링
renderUserList();
