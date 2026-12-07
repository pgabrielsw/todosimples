/**
 * TodoSimples — interface.
 * Vincula os formulários da tela ao backend via a camada `api`.
 */
(() => {
  'use strict';

  const SESSION_KEY = 'todosimples.session';
  const MAX_TOASTS = 3;

  const state = {
    session: null,
    tasks: [],
    search: '',
    editingId: null,
    hasLoaded: false,
  };

  const el = {};

  const ICONS = {
    success:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>',
    error:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    info:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>',
    cancel:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  };

  /* -------------------------------------------------------
     Inicialização
     ------------------------------------------------------- */

  function init() {
    cacheElements();
    bindEvents();
    renderToday();
    el.apiBaseLabel.textContent = api.baseUrl;
    el.footerApi.textContent = api.baseUrl;
    restoreSession();
  }

  function cacheElements() {
    const ids = [
      'connectionBanner', 'connectionBannerText', 'retryConnectionBtn',
      'authView', 'apiBaseLabel', 'authTitle', 'authSub', 'tabLogin', 'tabRegister',
      'loginForm', 'loginUsername', 'loginPassword', 'loginError', 'loginSubmit',
      'registerForm', 'registerUsername', 'registerPassword', 'registerConfirm',
      'registerError', 'registerSubmit',
      'appView', 'userAvatar', 'userName', 'logoutBtn', 'todayLabel', 'greeting',
      'taskSummary', 'totalCount', 'taskForm', 'taskInput', 'taskSubmit',
      'searchInput', 'refreshBtn', 'taskCount', 'taskList', 'taskSkeleton',
      'emptyState', 'emptyTitle', 'emptyText', 'emptyAction',
      'toastContainer', 'confirmDialog', 'confirmTitle', 'confirmMessage',
      'confirmOk', 'confirmCancel', 'taskTemplate', 'footerApi',
    ];

    ids.forEach((id) => {
      el[id] = document.getElementById(id);
    });
  }

  function bindEvents() {
    el.tabLogin.addEventListener('click', () => setAuthTab('login'));
    el.tabRegister.addEventListener('click', () => setAuthTab('register'));
    [el.tabLogin, el.tabRegister].forEach((tab) => {
      tab.addEventListener('keydown', handleTabKeydown);
    });

    document.querySelectorAll('[data-goto]').forEach((button) => {
      button.addEventListener('click', () => setAuthTab(button.dataset.goto));
    });

    document.querySelectorAll('.password-toggle').forEach((button) => {
      button.addEventListener('click', () => togglePassword(button));
    });

    el.loginForm.addEventListener('submit', handleLogin);
    el.registerForm.addEventListener('submit', handleRegister);

    el.logoutBtn.addEventListener('click', handleLogout);
    el.taskForm.addEventListener('submit', handleCreateTask);
    el.refreshBtn.addEventListener('click', () => loadTasks());
    el.retryConnectionBtn.addEventListener('click', () => window.location.reload());

    el.searchInput.addEventListener('input', () => {
      state.search = el.searchInput.value;
      state.editingId = null;
      renderTasks();
    });

    el.emptyAction.addEventListener('click', () => {
      state.search = '';
      el.searchInput.value = '';
      renderTasks();
      el.searchInput.focus();
    });
  }

  function restoreSession() {
    const saved = readSession();

    if (!saved) {
      setView('auth');
      return;
    }

    state.session = saved;
    setView('app');
    loadTasks();
  }

  /* -------------------------------------------------------
     Sessão
     ------------------------------------------------------- */

  function readSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;

      const data = JSON.parse(raw);
      if (!data || data.id == null || !data.username) return null;

      const id = Number(data.id);
      if (!Number.isFinite(id)) return null;

      return { id, username: String(data.username) };
    } catch {
      return null;
    }
  }

  function saveSession() {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(state.session));
    } catch {
      /* modo privado pode bloquear o localStorage */
    }
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }

  function startSession(user, { focusComposer = true } = {}) {
    state.session = { id: Number(user.id), username: String(user.username) };
    state.tasks = [];
    state.hasLoaded = false;
    state.search = '';
    state.editingId = null;
    el.searchInput.value = '';
    saveSession();
    setView('app');
    loadTasks();

    if (focusComposer) {
      requestAnimationFrame(() => el.taskInput.focus({ preventScroll: true }));
    }
  }

  function endSession(message) {
    clearSession();
    state.session = null;
    state.tasks = [];
    state.search = '';
    state.editingId = null;
    state.hasLoaded = false;

    el.taskList.replaceChildren();
    el.taskInput.value = '';
    el.searchInput.value = '';
    el.loginForm.reset();
    el.registerForm.reset();
    clearFormError(el.loginError);
    clearFormError(el.registerError);

    setView('auth');
    setAuthTab('login');

    if (message) toast(message, 'info');
  }

  function handleLogout() {
    endSession('Você saiu da sua conta.');
  }

  /* -------------------------------------------------------
     Autenticação
     ------------------------------------------------------- */

  function handleTabKeydown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

    event.preventDefault();
    const isLogin = el.tabLogin.classList.contains('is-active');
    const next = isLogin ? 'register' : 'login';
    setAuthTab(next);
    (next === 'login' ? el.tabLogin : el.tabRegister).focus();
  }

  function setAuthTab(tab) {
    const isLogin = tab === 'login';

    el.tabLogin.classList.toggle('is-active', isLogin);
    el.tabRegister.classList.toggle('is-active', !isLogin);
    el.tabLogin.setAttribute('aria-selected', String(isLogin));
    el.tabRegister.setAttribute('aria-selected', String(!isLogin));

    el.loginForm.hidden = !isLogin;
    el.registerForm.hidden = isLogin;

    el.authTitle.textContent = isLogin ? 'Bem-vindo de volta' : 'Crie sua conta';
    el.authSub.textContent = isLogin
      ? 'Entre para acessar suas tarefas.'
      : 'Leva menos de um minuto — e é grátis.';

    clearFormError(el.loginError);
    clearFormError(el.registerError);

    const target = isLogin ? el.loginUsername : el.registerUsername;
    if (!el.authView.hidden) requestAnimationFrame(() => target.focus());
  }

  function togglePassword(button) {
    const input = document.getElementById(button.dataset.target);
    if (!input) return;

    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(show));
    button.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
  }

  async function handleLogin(event) {
    event.preventDefault();
    clearFormError(el.loginError);

    const username = el.loginUsername.value.trim();
    const password = el.loginPassword.value;

    if (!username || !password) {
      showFormError(el.loginError, 'Preencha usuário e senha para continuar.');
      shake(el.loginForm);
      return;
    }

    setButtonLoading(el.loginSubmit, true);

    try {
      const user = await api.login(username, password);
      hideConnectionBanner();
      el.loginForm.reset();
      startSession(user);
      toast(`Bem-vindo de volta, ${user.username}!`, 'success');
    } catch (error) {
      if (error.status === 0) showConnectionBanner();
      showFormError(
        el.loginError,
        error.status === 401
          ? 'Usuário ou senha inválidos.'
          : error.message || 'Não foi possível entrar. Tente novamente.'
      );
      shake(el.loginForm);
    } finally {
      setButtonLoading(el.loginSubmit, false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    clearFormError(el.registerError);

    const username = el.registerUsername.value.trim();
    const password = el.registerPassword.value;
    const confirmation = el.registerConfirm.value;

    if (username.length < 2) {
      showFormError(el.registerError, 'Escolha um usuário com pelo menos 2 caracteres.');
      el.registerUsername.focus();
      shake(el.registerForm);
      return;
    }

    if (password.length < 8) {
      showFormError(el.registerError, 'A senha precisa ter pelo menos 8 caracteres.');
      el.registerPassword.focus();
      shake(el.registerForm);
      return;
    }

    if (password !== confirmation) {
      showFormError(el.registerError, 'As senhas não conferem. Digite novamente.');
      el.registerConfirm.focus();
      shake(el.registerForm);
      return;
    }

    setButtonLoading(el.registerSubmit, true);

    try {
      await api.register(username, password);
      const user = await api.login(username, password);
      hideConnectionBanner();
      el.registerForm.reset();
      startSession(user);
      toast(`Conta criada. Bem-vindo, ${user.username}!`, 'success');
    } catch (error) {
      if (error.status === 0) showConnectionBanner();
      showFormError(
        el.registerError,
        error.status === 409
          ? 'Este nome de usuário já está em uso. Escolha outro.'
          : error.message || 'Não foi possível criar sua conta. Tente novamente.'
      );
      shake(el.registerForm);
    } finally {
      setButtonLoading(el.registerSubmit, false);
    }
  }

  /* -------------------------------------------------------
     Tarefas
     ------------------------------------------------------- */

  async function loadTasks({ silent = false } = {}) {
    if (!state.session) return;

    el.refreshBtn.classList.add('is-spinning');
    el.refreshBtn.disabled = true;
    el.taskList.setAttribute('aria-busy', 'true');

    if (!silent && !state.hasLoaded) {
      el.taskSkeleton.hidden = false;
      el.taskList.hidden = true;
      el.emptyState.hidden = true;
    }

    try {
      const tasks = await api.listTasks(state.session.id);
      state.tasks = Array.isArray(tasks) ? tasks : [];
      state.hasLoaded = true;
      hideConnectionBanner();
      renderTasks();
      updateSummary();
    } catch (error) {
      if (error.status === 404) {
        endSession('Sua sessão expirou. Entre novamente.');
        return;
      }

      handleError(error, 'Não foi possível carregar suas tarefas.');

      if (!state.hasLoaded) {
        renderTasks({ error: true });
        el.taskSummary.textContent = 'Não foi possível carregar suas tarefas agora.';
      }
    } finally {
      el.taskSkeleton.hidden = true;
      el.refreshBtn.classList.remove('is-spinning');
      el.refreshBtn.disabled = false;
      el.taskList.removeAttribute('aria-busy');
    }
  }

  async function handleCreateTask(event) {
    event.preventDefault();
    if (!state.session) return;

    const description = el.taskInput.value.trim();

    if (!description) {
      el.taskInput.focus();
      return;
    }

    el.taskInput.value = description;

    if (!el.taskForm.reportValidity()) return;

    setButtonLoading(el.taskSubmit, true);
    el.taskInput.disabled = true;

    try {
      await api.createTask({
        description,
        user: { id: state.session.id },
      });

      el.taskInput.value = '';

      if (state.search) {
        state.search = '';
        el.searchInput.value = '';
      }

      hideConnectionBanner();
      await loadTasks({ silent: true });
      toast('Tarefa adicionada.', 'success');
    } catch (error) {
      handleError(error, 'Não foi possível adicionar a tarefa.');
    } finally {
      setButtonLoading(el.taskSubmit, false);
      el.taskInput.disabled = false;
      el.taskInput.focus({ preventScroll: true });
    }
  }

  function startEdit(taskId) {
    state.editingId = taskId;
    renderTasks();
  }

  function cancelEdit() {
    state.editingId = null;
    renderTasks();
  }

  async function saveEdit(event, task, form) {
    event.preventDefault();

    const input = form.querySelector('input');
    const description = input.value.trim();

    if (!description) {
      input.focus();
      return;
    }

    if (description === task.description) {
      cancelEdit();
      return;
    }

    const submit = form.querySelector('button[type="submit"]');
    input.disabled = true;
    submit.disabled = true;

    try {
      await api.updateTask(task.id, {
        description,
        user: { id: state.session.id },
      });

      task.description = description;
      state.editingId = null;
      renderTasks();
      toast('Tarefa atualizada.', 'success');
    } catch (error) {
      input.disabled = false;
      submit.disabled = false;
      handleError(error, 'Não foi possível atualizar a tarefa.');
    }
  }

  async function removeTask(task, node) {
    const confirmed = await askConfirm({
      title: 'Excluir tarefa?',
      message: `“${truncate(task.description, 140)}” será removida permanentemente.`,
      confirmLabel: 'Excluir',
    });

    if (!confirmed) return;

    node.classList.add('task--removing');

    try {
      await api.deleteTask(task.id);
      state.tasks = state.tasks.filter((item) => item.id !== task.id);
      if (state.editingId === task.id) state.editingId = null;
      renderTasks();
      updateSummary();
      toast('Tarefa excluída.', 'success');
    } catch (error) {
      node.classList.remove('task--removing');
      handleError(error, 'Não foi possível excluir a tarefa.');
    }
  }

  /* -------------------------------------------------------
     Renderização
     ------------------------------------------------------- */

  function renderTasks({ error = false } = {}) {
    const query = state.search.trim().toLowerCase();
    const visible = query
      ? state.tasks.filter((task) =>
          String(task.description || '').toLowerCase().includes(query)
        )
      : state.tasks;

    el.taskList.replaceChildren();

    if (error) {
      el.taskList.hidden = true;
      el.emptyState.hidden = false;
      el.emptyTitle.textContent = 'Não foi possível carregar';
      el.emptyText.textContent =
        'Confirme se o backend está rodando e use o botão de atualizar para tentar de novo.';
      el.emptyAction.hidden = true;
      el.taskCount.textContent = '—';
      return;
    }

    if (state.tasks.length === 0) {
      el.taskList.hidden = true;
      el.emptyState.hidden = false;
      el.emptyTitle.textContent = 'Sua lista está vazia';
      el.emptyText.textContent =
        'Adicione a primeira tarefa acima e comece a organizar o seu dia.';
      el.emptyAction.hidden = true;
    } else if (visible.length === 0) {
      el.taskList.hidden = true;
      el.emptyState.hidden = false;
      el.emptyTitle.textContent = 'Nenhum resultado';
      el.emptyText.textContent = `Nada encontrado para “${state.search.trim()}”. Tente outra palavra.`;
      el.emptyAction.hidden = false;
    } else {
      el.emptyState.hidden = true;
      el.taskList.hidden = false;

      visible.forEach((task, index) => {
        const node = buildTaskItem(task);
        node.style.animationDelay = `${Math.min(index, 8) * 30}ms`;
        el.taskList.appendChild(node);
      });
    }

    el.taskCount.textContent = query
      ? `${visible.length} de ${state.tasks.length}`
      : `${state.tasks.length} ${state.tasks.length === 1 ? 'tarefa' : 'tarefas'}`;
  }

  function buildTaskItem(task) {
    const node = el.taskTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.id = String(task.id);

    const body = node.querySelector('.task__body');
    const description = node.querySelector('.task__description');
    description.textContent = task.description;

    if (state.editingId === task.id) {
      node.classList.add('task--editing');
      node.querySelector('.task__actions').hidden = true;
      body.replaceChildren(buildEditForm(task));
      return node;
    }

    const editButton = node.querySelector('.task__edit');
    const deleteButton = node.querySelector('.task__delete');
    editButton.setAttribute('aria-label', `Editar tarefa: ${task.description}`);
    deleteButton.setAttribute('aria-label', `Excluir tarefa: ${task.description}`);
    editButton.addEventListener('click', () => startEdit(task.id));
    deleteButton.addEventListener('click', () => removeTask(task, node));

    return node;
  }

  function buildEditForm(task) {
    const form = document.createElement('form');
    form.className = 'task__edit';
    form.innerHTML = `
      <input class="task__edit-input" type="text" maxlength="255" required
             aria-label="Editar descrição da tarefa">
      <button class="icon-btn icon-btn--success" type="submit" title="Salvar" aria-label="Salvar alterações">
        ${ICONS.check}
      </button>
      <button class="icon-btn" type="button" title="Cancelar" aria-label="Cancelar edição" data-action="cancel">
        ${ICONS.cancel}
      </button>
    `;

    const input = form.querySelector('input');
    input.value = task.description;

    form.addEventListener('submit', (event) => saveEdit(event, task, form));
    form.querySelector('[data-action="cancel"]').addEventListener('click', cancelEdit);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelEdit();
      }
    });

    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });

    return form;
  }

  function renderUser() {
    if (!state.session) return;

    el.userName.textContent = state.session.username;
    el.userAvatar.textContent = getInitials(state.session.username);
    el.greeting.textContent = `${greetingForHour()}, ${state.session.username}`;
  }

  function updateSummary() {
    const total = state.tasks.length;
    el.totalCount.textContent = String(total);

    if (total === 0) {
      el.taskSummary.textContent = 'Nada na lista ainda. Que tal começar agora?';
    } else if (total === 1) {
      el.taskSummary.textContent = 'Você tem 1 tarefa na sua lista.';
    } else {
      el.taskSummary.textContent = `Você tem ${total} tarefas na sua lista.`;
    }

    if (!el.appView.hidden) {
      document.title = `${total} ${total === 1 ? 'tarefa' : 'tarefas'} · TodoSimples`;
    }
  }

  function setView(view) {
    const isApp = view === 'app';

    el.authView.hidden = isApp;
    el.appView.hidden = !isApp;
    document.body.classList.toggle('is-app', isApp);

    if (isApp) {
      renderUser();
      renderToday();
      updateSummary();
    } else {
      document.title = 'TodoSimples — organize suas tarefas';
    }
  }

  function renderToday() {
    const now = new Date();
    const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(now);
    const day = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' }).format(now);
    el.todayLabel.textContent = `${capitalize(weekday)}, ${day}`;
  }

  /* -------------------------------------------------------
     Utilidades de UI
     ------------------------------------------------------- */

  function greetingForHour() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  }

  function getInitials(name) {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function capitalize(text) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  }

  function truncate(text, max) {
    const value = String(text);
    return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;
  }

  function setButtonLoading(button, loading) {
    button.classList.toggle('is-loading', loading);
    button.disabled = loading;
    if (loading) {
      button.setAttribute('aria-busy', 'true');
    } else {
      button.removeAttribute('aria-busy');
    }
  }

  function showFormError(node, message) {
    node.textContent = message;
    node.hidden = false;
  }

  function clearFormError(node) {
    node.textContent = '';
    node.hidden = true;
  }

  function shake(form) {
    form.classList.remove('shake');
    void form.offsetWidth;
    form.classList.add('shake');
    setTimeout(() => form.classList.remove('shake'), 450);
  }

  function showConnectionBanner() {
    el.connectionBanner.hidden = false;
  }

  function hideConnectionBanner() {
    el.connectionBanner.hidden = true;
  }

  function handleError(error, fallback) {
    if (error && error.status === 0) showConnectionBanner();
    toast((error && error.message) || fallback, 'error');
    if (error && error.status >= 500) {
      console.error('[TodoSimples]', error);
    }
  }

  function toast(message, type = 'info') {
    const node = document.createElement('div');
    node.className = `toast toast--${type}`;
    node.setAttribute('role', type === 'error' ? 'alert' : 'status');
    node.innerHTML = `
      <span class="toast__icon">${ICONS[type] || ICONS.info}</span>
      <p class="toast__msg"></p>
      <button class="toast__close" type="button" aria-label="Fechar notificação">${ICONS.close}</button>
    `;
    node.querySelector('.toast__msg').textContent = message;

    const dismiss = () => {
      if (!node.isConnected || node.classList.contains('toast--out')) return;
      node.classList.add('toast--out');
      node.addEventListener('animationend', () => node.remove(), { once: true });
      setTimeout(() => node.remove(), 400);
    };

    node.querySelector('.toast__close').addEventListener('click', dismiss);
    el.toastContainer.appendChild(node);

    while (el.toastContainer.children.length > MAX_TOASTS) {
      el.toastContainer.firstElementChild.remove();
    }

    setTimeout(dismiss, type === 'error' ? 6000 : 4200);
  }

  function askConfirm({ title, message, confirmLabel = 'Confirmar' }) {
    return new Promise((resolve) => {
      const previousFocus = document.activeElement;

      if (el.confirmDialog.open) el.confirmDialog.close('cancel');

      el.confirmTitle.textContent = title;
      el.confirmMessage.textContent = message;
      el.confirmOk.textContent = confirmLabel;
      el.confirmDialog.returnValue = 'cancel';

      const onClose = () => {
        el.confirmDialog.removeEventListener('close', onClose);
        if (previousFocus instanceof HTMLElement) previousFocus.focus();
        resolve(el.confirmDialog.returnValue === 'confirm');
      };

      el.confirmDialog.addEventListener('close', onClose);
      el.confirmDialog.showModal();
      requestAnimationFrame(() => el.confirmCancel.focus());
    });
  }

  /* -------------------------------------------------------
     Start
     ------------------------------------------------------- */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
