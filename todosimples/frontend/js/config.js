/**
 * Configuração do frontend.
 *
 * Aponte para a URL onde o backend Spring Boot está rodando.
 * Também é possível sobrescrever sem editar o arquivo:
 *   - pela URL:  index.html?api=http://192.168.0.10:8080
 *   - ou no console: localStorage.setItem('todosimples.api', 'http://...')
 */
window.TODO_CONFIG = {
  API_BASE_URL: 'http://localhost:8080',
};
