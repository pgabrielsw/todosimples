/**
 * Camada de acesso à API do TodoSimples.
 * Exposta globalmente como `api`.
 */
(() => {
  'use strict';

  const DEFAULT_BASE_URL = 'http://localhost:8080';

  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get('api');
  let fromStorage = null;
  try {
    fromStorage = localStorage.getItem('todosimples.api');
  } catch {
    /* localStorage indisponível */
  }

  const configured =
    fromQuery ||
    fromStorage ||
    (window.TODO_CONFIG && window.TODO_CONFIG.API_BASE_URL) ||
    DEFAULT_BASE_URL;

  const baseUrl = String(configured).trim().replace(/\/+$/, '');

  const DEFAULT_MESSAGES = {
    400: 'Os dados enviados são inválidos. Revise os campos e tente novamente.',
    401: 'Usuário ou senha inválidos.',
    403: 'Você não tem permissão para executar esta ação.',
    404: 'Não encontramos o que você procurava.',
    409: 'Já existe um registro com esses dados.',
    500: 'O servidor encontrou um erro inesperado. Tente novamente em instantes.',
  };

  class ApiError extends Error {
    constructor(message, status = 0, payload = null) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
      this.payload = payload;
    }
  }

  function extractMessage(payload) {
    if (!payload) return null;

    if (typeof payload === 'string') {
      const text = payload.trim();
      return text && !text.startsWith('<') ? text : null;
    }

    if (typeof payload === 'object') {
      if (Array.isArray(payload.errors) && payload.errors.length > 0) {
        const fieldMessages = payload.errors
          .map((item) => item && (item.defaultMessage || item.message))
          .filter(Boolean);
        if (fieldMessages.length > 0) return fieldMessages.join(' ');
      }
      if (typeof payload.message === 'string' && payload.message.trim()) {
        return payload.message.trim();
      }
      if (typeof payload.error === 'string' && payload.error.trim()) {
        return payload.error.trim();
      }
    }

    return null;
  }

  async function request(path, { method = 'GET', body, headers = {} } = {}) {
    const init = {
      method,
      headers: { Accept: 'application/json', ...headers },
    };

    if (body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(`${baseUrl}${path}`, init);
    } catch {
      throw new ApiError(
        'Não foi possível conectar ao servidor. Verifique se o backend está rodando.',
        0
      );
    }

    const raw = await response.text();
    let payload = null;

    if (raw) {
      try {
        payload = JSON.parse(raw);
      } catch {
        payload = raw;
      }
    }

    if (!response.ok) {
      const message =
        extractMessage(payload) ||
        DEFAULT_MESSAGES[response.status] ||
        `A requisição falhou (HTTP ${response.status}).`;
      throw new ApiError(message, response.status, payload);
    }

    return payload;
  }

  window.api = Object.freeze({
    baseUrl,
    ApiError,

    login(username, password) {
      return request('/user/login', {
        method: 'POST',
        body: { username, password },
      });
    },

    register(username, password) {
      return request('/user', {
        method: 'POST',
        body: { username, password },
      });
    },

    getUser(id) {
      return request(`/user/${encodeURIComponent(id)}`);
    },

    listTasks(userId) {
      return request(`/task/user/${encodeURIComponent(userId)}`);
    },

    createTask(task) {
      return request('/task', { method: 'POST', body: task });
    },

    updateTask(id, task) {
      return request(`/task/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: task,
      });
    },

    deleteTask(id) {
      return request(`/task/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  });
})();
