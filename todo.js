// ===== 상태 =====
// todos: { id, text, done } 객체 배열. 새로고침 시 초기화됩니다(FR 범위: 배열 저장).
let todos = [];
let nextId = 1;

// ===== DOM 참조 =====
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const todoCount = document.getElementById('todoCount');

/**
 * renderTodos()
 * - 현재 todos 배열 상태를 화면(ul#todoList)에 다시 그립니다.
 * - 목록이 비어 있으면 안내 문구를, 있으면 각 항목을 li로 생성합니다.
 * - 완료된 항목에는 'todo__item--done' 클래스를 붙여 취소선 스타일을 적용합니다.
 */
function renderTodos() {
  if (todos.length === 0) {
    todoList.innerHTML = '<li class="todo__empty">등록된 일정이 없습니다</li>';
    todoCount.textContent = '';
    return;
  }

  todoList.innerHTML = '';
  todos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = 'todo__item' + (todo.done ? ' todo__item--done' : '');
    li.innerHTML = `
      <input type="checkbox" class="todo__checkbox" data-id="${todo.id}" ${todo.done ? 'checked' : ''} aria-label="완료 처리">
      <span class="todo__text">${escapeHtml(todo.text)}</span>
      <button type="button" class="todo__delete-btn" data-id="${todo.id}" aria-label="삭제">×</button>
    `;
    todoList.appendChild(li);
  });

  const doneCount = todos.filter((t) => t.done).length;
  todoCount.textContent = `총 ${todos.length}개 · 완료 ${doneCount}개`;
}

/**
 * escapeHtml(str)
 * - 사용자가 입력한 텍스트를 그대로 innerHTML에 넣으면 HTML/스크립트가 실행될 수 있어
 *   특수문자를 이스케이프 처리하여 항상 순수 텍스트로만 표시되도록 합니다.
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * addTodo(text)
 * - FR1(일정 추가) 구현부.
 * - 공백만 입력된 경우는 무시합니다.
 * - 새 todo 객체를 생성해 배열 맨 뒤에 추가하고 화면을 다시 그립니다.
 */
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  todos.push({ id: nextId++, text: trimmed, done: false });
  renderTodos();
}

/**
 * deleteTodo(id)
 * - FR2(일정 삭제) 구현부.
 * - 전달받은 id와 일치하지 않는 항목만 남기는 방식으로 배열에서 제거합니다.
 */
function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  renderTodos();
}

/**
 * toggleDone(id)
 * - 추가 이벤트: 체크박스를 클릭하면 완료 여부(done)를 반전시킵니다.
 * - FR1/FR2 필수 요구사항은 아니지만, 일정 관리 흐름상 자연스럽게 필요해 함께 구현했습니다.
 */
function toggleDone(id) {
  const todo = todos.find((t) => t.id === id);
  if (!todo) return;
  todo.done = !todo.done;
  renderTodos();
}

// ===== 이벤트 바인딩 =====

// 폼 제출(추가 버튼 클릭 또는 입력창에서 Enter) → addTodo 호출
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addTodo(todoInput.value);
  todoInput.value = '';
  todoInput.focus();
});

// 목록 영역 클릭을 위임(delegation) 처리
// - 체크박스를 클릭했으면 toggleDone
// - 삭제 버튼을 클릭했으면 deleteTodo
todoList.addEventListener('click', (e) => {
  const checkbox = e.target.closest('.todo__checkbox');
  if (checkbox) {
    toggleDone(Number(checkbox.dataset.id));
    return;
  }
  const delBtn = e.target.closest('.todo__delete-btn');
  if (delBtn) {
    deleteTodo(Number(delBtn.dataset.id));
  }
});

// 초기 렌더링
renderTodos();
