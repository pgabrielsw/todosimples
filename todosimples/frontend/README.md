# TodoSimples — Frontend

Interface em HTML, CSS e JavaScript puro (sem frameworks e sem build) conectada à API Spring Boot do projeto.

## Como rodar

Os comandos abaixo partem da **raiz do repositório**.

1. Suba o backend (a pasta `todosimples` é o projeto Maven):

   ```bash
   cd todosimples
   ./mvnw spring-boot:run
   # Windows: .\mvnw.cmd spring-boot:run
   ```

   A API ficará em `http://localhost:8080`.

2. Em outro terminal, sirva a pasta `frontend` por um servidor HTTP local (não abra o `index.html` direto pelo `file://`, pois o navegador bloqueia chamadas à API):

   ```bash
   # com Node.js, a partir da raiz do repositório
   npx serve todosimples/frontend

   # ou, de dentro da pasta todosimples
   npx serve frontend

   # ou com Python, a partir da raiz
   python -m http.server 5500 --directory todosimples/frontend
   ```

3. Abra a URL exibida (por exemplo `http://localhost:3000` ou `http://localhost:5500`) e crie sua conta.

## URL da API

A URL padrão está em `js/config.js`:

```js
window.TODO_CONFIG = {
  API_BASE_URL: 'http://localhost:8080',
};
```

Também é possível apontar para outro endereço sem editar o arquivo:

- pela URL: `index.html?api=http://192.168.0.10:8080`
- pelo console: `localStorage.setItem('todosimples.api', 'http://192.168.0.10:8080')`

## CORS

O backend já está configurado em `configs/WebConfig.java` para aceitar requisições de qualquer origem
(`allowedOriginPatterns("*")`) nos métodos `GET`, `POST`, `PUT`, `DELETE` e `OPTIONS`.
Se quiser restringir, troque o padrão pela origem do frontend, por exemplo:

```java
.allowedOriginPatterns("http://localhost:5500", "http://127.0.0.1:5500")
```

## Endpoints usados

| Ação | Método | Rota |
| --- | --- | --- |
| Login | `POST` | `/user/login` |
| Criar conta | `POST` | `/user` |
| Listar tarefas do usuário | `GET` | `/task/user/{userId}` |
| Criar tarefa | `POST` | `/task` |
| Atualizar tarefa | `PUT` | `/task/{id}` |
| Excluir tarefa | `DELETE` | `/task/{id}` |

## Recursos da interface

- Login e cadastro com validação e mensagens de erro vindas da API
- Sessão salva no `localStorage` (somente `id` e `username`, nunca a senha)
- Criar, editar (inline), excluir (com confirmação) e buscar tarefas
- Estados de carregamento, lista vazia, falha de conexão e notificações
- Layout responsivo e acessível (teclado, foco visível, leitores de tela)
