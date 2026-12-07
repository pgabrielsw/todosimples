# TodoSimples

![Java](https://img.shields.io/badge/Java-25-orange?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2.0-6DB33F?logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8%2B-4479A1?logo=mysql&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

API REST de tarefas por usuário, construída com **Spring Boot**, consumida por um frontend em **HTML, CSS e JavaScript puro**.

> **Objetivo do projeto:** "Aprender a aplicar conceitos de Rest APIs e sintaxe springboot."

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Arquitetura](#arquitetura)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Modelo de dados](#modelo-de-dados)
- [API REST](#api-rest)
- [Regras de negócio e validação](#regras-de-negócio-e-validação)
- [Tratamento de erros](#tratamento-de-erros)
- [CORS](#cors)
- [Como executar](#como-executar)
- [Exemplos de uso](#exemplos-de-uso)
- [Frontend](#frontend)
- [Conceitos praticados](#conceitos-praticados)
- [Limitações e próximos passos](#limitações-e-próximos-passos)
- [Autor](#autor)

---

## Sobre o projeto

O **TodoSimples** é um projeto de estudo que implementa o clássico "gerenciador de tarefas", mas com foco em praticar o ciclo completo de uma aplicação web:

1. modelagem de entidades e relacionamentos com JPA;
2. camadas de controller, service e repository;
3. exposição de recursos via API REST em Spring Boot;
4. consumo da API por um frontend sem frameworks;
5. configuração de CORS para permitir que frontend e backend rodem em portas diferentes.

Cada usuário possui seu próprio conjunto de tarefas. O frontend permite criar conta, entrar, criar, editar, buscar e excluir tarefas.

---

## Funcionalidades

### Backend

- Cadastro de usuários com nome de usuário único.
- Login por usuário e senha.
- Consulta, atualização e exclusão de usuários.
- CRUD de tarefas vinculadas a um usuário.
- Listagem de tarefas por usuário.
- Respostas HTTP com status e cabeçalho `Location` adequados.
- Erros de negócio retornados em JSON (`400`, `401`, `404`, `409`).
- CORS habilitado para o frontend.
- Senha nunca retornada nos JSONs de resposta.

### Frontend

- Tela de login e criação de conta com validação.
- Sessão persistida no navegador (somente `id` e `username`).
- Listagem de tarefas com contador e busca.
- Criação de tarefa.
- Edição inline (sem sair da lista).
- Exclusão com diálogo de confirmação.
- Notificações (toasts), estados de carregamento, lista vazia e aviso de servidor offline.
- Layout responsivo, navegação por teclado e foco visível.
- Recarregamento da sessão sem precisar fazer login de novo.

---

## Tecnologias utilizadas

### Backend

| Tecnologia | Versão / artefato | Uso |
| --- | --- | --- |
| Java | 25 (projeto) | Linguagem e plataforma |
| Spring Boot | 4.2.0 | Base da aplicação |
| Spring Web MVC | `spring-boot-starter-webmvc` | Controllers REST |
| Spring Data JPA | `spring-boot-starter-data-jpa` | Repositórios e persistência |
| Hibernate ORM | 7.4.x | Implementação JPA |
| Bean Validation | `spring-boot-validation` | Validações com Jakarta Validation |
| Jackson | via Spring Web | Serialização/desserialização JSON |
| MySQL | `mysql-connector-j` | Banco de dados relacional |
| H2 | `spring-boot-h2console` | Dependência de console H2 para estudo |
| Spring Boot DevTools | `spring-boot-devtools` | Recarregamento durante o desenvolvimento |
| Maven Wrapper | 3.10.2 | Build e execução sem instalar Maven |
| Tomcat | 11.x (embutido) | Servidor HTTP |

### Frontend

| Tecnologia | Uso |
| --- | --- |
| HTML5 | Estrutura semântica, `<template>`, `<dialog>` |
| CSS3 | Variáveis, Grid, Flexbox, animações, media queries, `:has`, `:focus-visible` |
| JavaScript (ES2020+) | Lógica da SPA, `fetch`, `async/await`, `localStorage`, `Intl` |
| `npx serve` ou `python -m http.server` | Servidor estático local |

O frontend não usa frameworks nem ferramentas de build: é composto por arquivos estáticos.

### Ferramentas e ambiente

- IntelliJ IDEA (`.idea/`)
- Git e GitHub
- PowerShell / terminal
- MySQL local (`localhost:3306`)

---

## Arquitetura

Fluxo de uma requisição:

```text
Navegador (HTML/CSS/JS)
        │  fetch (JSON)
        ▼
Spring Web MVC  ──►  CORS (WebConfig)
        │
        ▼
Controller  ──►  Service  ──►  Repository  ──►  MySQL
   (@RestController)  (@Service)   (JpaRepository)
        │
        ▼
ResponseEntity / JSON / status HTTP
```

### Camadas do backend

| Camada | Pacote | Responsabilidade |
| --- | --- | --- |
| Controllers | `controllers` | Receber HTTP, validar entrada e montar a resposta |
| Services | `services` | Regras de negócio e transações |
| Repositories | `repositories` | Acesso ao banco via Spring Data JPA |
| Models | `models` | Entidades JPA (`User`, `Task`) |
| Configs | `configs` | CORS e tratamento global de exceções |

### Decisões do projeto

- **Sem DTOs:** as entidades são usadas diretamente no JSON, para manter o projeto simples e didático.
- **Sessão sem token:** o login apenas valida as credenciais; o frontend guarda `id` e `username` no `localStorage`.
- **Frontend separado:** a interface é servida por outro servidor (porta 3000/5500) justamente para praticar CORS.
- **Senha write-only:** o campo `password` aceita escrita no JSON, mas não é serializado nas respostas.

---

## Estrutura de pastas

```text
todosimples/
├── README.md
├── .gitattributes
└── todosimples/                        # projeto Maven
    ├── frontend/                       # interface estática
    │   ├── index.html
    │   ├── README.md
    │   ├── css/
    │   │   └── style.css
    │   └── js/
    │       ├── config.js               # URL da API
    │       ├── api.js                  # camada fetch
    │       └── app.js                  # estado e interface
    ├── mvnw
    ├── mvnw.cmd
    ├── pom.xml
    └── src/
        ├── main/
        │   ├── java/br/com/pgabriel/todosimples/
        │   │   ├── TodosimplesApplication.java
        │   │   ├── configs/
        │   │   │   ├── WebConfig.java
        │   │   │   └── ApiExceptionHandler.java
        │   │   ├── controllers/
        │   │   │   ├── UserController.java
        │   │   │   └── TaskController.java
        │   │   ├── models/
        │   │   │   ├── User.java
        │   │   │   └── Task.java
        │   │   ├── repositories/
        │   │   │   ├── UserRepository.java
        │   │   │   └── TaskRepository.java
        │   │   └── services/
        │   │       ├── UserService.java
        │   │       └── TaskService.java
        │   └── resources/
        │       └── application.properties
        └── test/
            └── java/br/com/pgabriel/todosimples/
                └── TodosimplesApplicationTests.java
```

---

## Modelo de dados

### `User` — tabela `tb_user`

| Campo | Tipo | Regras |
| --- | --- | --- |
| `id` | `Long` | `@Id`, auto-incremento |
| `username` | `String` | obrigatório, único, 2 a 100 caracteres |
| `password` | `String` | obrigatório, mínimo de 8 caracteres, write-only no JSON |
| `tasks` | `List<Task>` | relação `@OneToMany`, ignorada no JSON |

### `Task` — tabela `tb_task`

| Campo | Tipo | Regras |
| --- | --- | --- |
| `id` | `Long` | `@Id`, auto-incremento |
| `user` | `User` | `@ManyToOne` obrigatório, chave estrangeira `user_id` |
| `description` | `String` | obrigatório, 1 a 255 caracteres |

### Relacionamento

```text
User 1 ──────── N Task
       (um usuário possui várias tarefas)
```

- `Task.user` é o lado proprietário da relação (`@JoinColumn(name = "user_id")`).
- `User.tasks` é o lado inverso (`mappedBy = "user"`), anotado com `@JsonIgnore` para evitar recursão na serialização.

---

## API REST

Base URL local: `http://localhost:8080`

### Usuários

| Método | Rota | Descrição | Sucesso |
| --- | --- | --- | --- |
| `GET` | `/user/{id}` | Busca usuário por ID | `200 OK` |
| `POST` | `/user` | Cria usuário | `201 Created` + `Location` |
| `POST` | `/user/login` | Valida usuário e senha | `200 OK` |
| `PUT` | `/user/{id}` | Atualiza a senha | `204 No Content` |
| `DELETE` | `/user/{id}` | Exclui usuário | `204 No Content` |

### Tarefas

| Método | Rota | Descrição | Sucesso |
| --- | --- | --- | --- |
| `GET` | `/task/{id}` | Busca tarefa por ID | `200 OK` |
| `GET` | `/task/user/{userId}` | Lista tarefas do usuário | `200 OK` |
| `POST` | `/task` | Cria tarefa | `201 Created` + `Location` |
| `PUT` | `/task/{id}` | Atualiza a descrição | `204 No Content` |
| `DELETE` | `/task/{id}` | Exclui tarefa | `204 No Content` |

### Corpo das requisições

Criar usuário:

```json
{
  "username": "pablo",
  "password": "senha1234"
}
```

Login:

```json
{
  "username": "pablo",
  "password": "senha1234"
}
```

Criar tarefa:

```json
{
  "description": "Estudar Spring Boot",
  "user": { "id": 1 }
}
```

Atualizar tarefa:

```json
{
  "description": "Estudar Spring Boot e JPA",
  "user": { "id": 1 }
}
```

### Exemplo de resposta

`GET /task/user/1` → `200 OK`

```json
[
  {
    "id": 1,
    "description": "Estudar Spring Boot",
    "user": {
      "id": 1,
      "username": "pablo"
    }
  }
]
```

Observe que `password` não aparece: o campo é `WRITE_ONLY` no Jackson.

---

## Regras de negócio e validação

- `username` é obrigatório e único; duplicidade retorna `409 Conflict`.
- `password` é obrigatório e precisa ter no mínimo 8 caracteres no cadastro.
- `description` é obrigatória e limitada a 255 caracteres.
- Toda tarefa precisa pertencer a um usuário existente.
- Login inválido retorna `401 Unauthorized`.
- Criação de tarefa com usuário inexistente retorna erro.
- Exclusão de usuário com tarefas relacionadas é bloqueada pelo banco (o service converte em mensagem de erro).

As validações usam **Jakarta Bean Validation** (`@NotNull`, `@NotEmpty`, `@Size`) e grupos (`CreateUser`, `UpdateUser`). O service também faz verificações explícitas para manter a API robusta.

---

## Tratamento de erros

O `ApiExceptionHandler` (`@RestControllerAdvice`) converte `ResponseStatusException` em JSON padronizado:

```json
{
  "status": 401,
  "message": "Usuário ou senha inválidos."
}
```

Status utilizados:

| Status | Situação |
| --- | --- |
| `200 OK` | Consulta/login bem-sucedidos |
| `201 Created` | Usuário ou tarefa criados |
| `204 No Content` | Atualização/exclusão sem corpo |
| `400 Bad Request` | Dados inválidos |
| `401 Unauthorized` | Login inválido |
| `404 Not Found` | Usuário ou tarefa não encontrados |
| `409 Conflict` | Nome de usuário já cadastrado |
| `500 Internal Server Error` | Erro inesperado |

---

## CORS

Como o frontend roda em outra porta/origem, o CORS é configurado em `configs/WebConfig.java`:

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .exposedHeaders("Location")
                .maxAge(3600);
    }
}
```

> Para produção, troque `allowedOriginPatterns("*")` pelas origens permitidas, por exemplo
> `"http://localhost:3000"` ou o domínio real do frontend.

---

## Como executar

### Pré-requisitos

- **JDK 25+** instalado (`java -version`)
- **MySQL** em execução em `localhost:3306`
- Node.js (opcional, para `npx serve`) **ou** Python 3 (para `http.server`)

A configuração atual do banco está em `todosimples/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/todosimples?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root
```

Ajuste usuário/senha se o seu MySQL for diferente. O banco `todosimples` é criado automaticamente, e as tabelas são gerenciadas por `spring.jpa.hibernate.ddl-auto=update`.

### 1. Backend

Na raiz do repositório:

```powershell
cd todosimples
.\mvnw.cmd spring-boot:run
```

Linux/macOS:

```bash
cd todosimples
./mvnw spring-boot:run
```

A API sobe em `http://localhost:8080`.

Para gerar o JAR:

```powershell
.\mvnw.cmd clean package
java -jar target\todosimples-0.0.1-SNAPSHOT.jar
```

### 2. Frontend

Em outro terminal, na pasta do projeto Maven:

```powershell
cd todosimples
npx serve frontend
```

Ou, a partir da raiz do repositório:

```powershell
npx serve todosimples/frontend
```

Alternativa com Python:

```powershell
python -m http.server 5500 --directory todosimples/frontend
```

Abra `http://localhost:3000` (ou `http://localhost:5500`), crie sua conta e comece a usar.

> Não abra o `index.html` diretamente via `file://`: o navegador bloqueia chamadas à API nesse contexto.

### 3. URL da API no frontend

O endereço padrão fica em `todosimples/frontend/js/config.js`:

```js
window.TODO_CONFIG = {
  API_BASE_URL: 'http://localhost:8080',
};
```

Também é possível sobrescrever sem editar o arquivo:

- pela URL: `http://localhost:3000/?api=http://192.168.0.10:8080`
- pelo console: `localStorage.setItem('todosimples.api', 'http://192.168.0.10:8080')`

---

## Exemplos de uso

### Com `curl`

Criar usuário:

```bash
curl -i -X POST http://localhost:8080/user \
  -H "Content-Type: application/json" \
  -d '{"username":"pablo","password":"senha1234"}'
```

Login:

```bash
curl -s -X POST http://localhost:8080/user/login \
  -H "Content-Type: application/json" \
  -d '{"username":"pablo","password":"senha1234"}'
```

Criar tarefa:

```bash
curl -i -X POST http://localhost:8080/task \
  -H "Content-Type: application/json" \
  -d '{"description":"Estudar Spring Boot","user":{"id":1}}'
```

Listar tarefas:

```bash
curl http://localhost:8080/task/user/1
```

### Com PowerShell

```powershell
$body = @{ username = "pablo"; password = "senha1234" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8080/user" -Method Post `
  -ContentType "application/json" -Body $body
```

---

## Frontend

O frontend está em `todosimples/frontend/` e é dividido em três arquivos JavaScript:

| Arquivo | Responsabilidade |
| --- | --- |
| `js/config.js` | Define `API_BASE_URL` |
| `js/api.js` | Encapsula `fetch`, monta URLs e converte erros em mensagens |
| `js/app.js` | Estado da tela, autenticação, CRUD, busca, toasts e diálogo |

### Sessão

A sessão é salva em `localStorage` na chave `todosimples.session`:

```json
{
  "id": 1,
  "username": "pablo"
}
```

A senha **não é persistida** pela aplicação. Ao recarregar a página, o frontend tenta restaurar a sessão e buscar as tarefas do usuário.

### Estados tratados

- carregando tarefas (skeleton);
- lista vazia;
- busca sem resultados;
- falha de conexão com aviso e opção de recarregar;
- erros de validação vindos da API;
- confirmação antes de excluir.

### Acessibilidade e responsividade

- formulários com `<label>` associados aos inputs;
- navegação por teclado nas abas e no diálogo;
- foco visível;
- textos alternativos/`aria-label` nos botões de ícone;
- layout adaptado para celular, tablet e desktop;
- respeito a `prefers-reduced-motion`.

---

## Conceitos praticados

### Spring Boot / REST

- [x] `@RestController`, `@RequestMapping` e verbos `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`
- [x] `@PathVariable` e `@RequestBody`
- [x] `ResponseEntity` e status HTTP (`200`, `201`, `204`, `400`, `401`, `404`, `409`)
- [x] Cabeçalho `Location` com `ServletUriComponentsBuilder`
- [x] Injeção de dependência por construtor
- [x] `@Service`, `@Transactional` e separação em camadas
- [x] `@RestControllerAdvice` para erros padronizados
- [x] `ResponseStatusException` com mensagens de negócio
- [x] CORS com `WebMvcConfigurer`
- [x] Bean Validation (`@Valid`, `@NotNull`, `@NotEmpty`, `@Size`, grupos)
- [x] Jackson: `@JsonProperty(access = WRITE_ONLY)` e `@JsonIgnore`

### JPA / Banco

- [x] `@Entity`, `@Table`, `@Id`, `@GeneratedValue`
- [x] `@ManyToOne`, `@OneToMany`, `@JoinColumn`, `mappedBy`
- [x] `JpaRepository`
- [x] Query method derivada: `findByUser_Id`
- [x] `existsByUsername` e `findByUsername`
- [x] `ddl-auto=update`
- [x] MySQL Connector/J

### Frontend

- [x] HTML semântico e formulários
- [x] CSS com variáveis, Grid, Flexbox, animações e responsividade
- [x] JavaScript modular por IIFE
- [x] `fetch` + `async/await`
- [x] Tratamento de erros HTTP e de rede
- [x] `localStorage` para sessão
- [x] Criação dinâmica de elementos com `<template>`
- [x] `<dialog>` nativo para confirmação
- [x] Feedback visual (toasts, skeleton, estados vazios)
- [x] Acessibilidade básica (ARIA, teclado, foco)

---

## Limitações e próximos passos

Este é um projeto de estudo, então algumas decisões são simplificadas de propósito:

### Limitações atuais

- **Senhas em texto puro** no banco de dados.
- **Sem autenticação real por token/sessão**: os endpoints são abertos; qualquer cliente que saiba o `id` pode consultar tarefas de outro usuário.
- **Sem DTOs**: as entidades são expostas diretamente na API.
- **Sem paginação** na listagem de tarefas.
- **Tarefa sem status de concluída** (o modelo possui apenas descrição).
- **CORS liberado para qualquer origem** (adequado apenas para desenvolvimento).
- **Sem migrações** (Flyway/Liquibase); o schema é atualizado por `ddl-auto`.
- **Testes automatizados** cobrem apenas o carregamento do contexto Spring.

### Melhorias sugeridas

1. Hash de senha com **BCrypt** (`spring-security-crypto`).
2. Autenticação com **JWT** ou sessão e proteção dos endpoints.
3. Validação de propriedade: usuário só acessa as próprias tarefas.
4. DTOs de entrada/saída (`UserRequest`, `TaskResponse`, etc.).
5. Campo `completed` e filtros por status.
6. Paginação e ordenação.
7. Testes de controller com `MockMvc` e testes de integração.
8. Migrações com Flyway.
9. Docker Compose para MySQL + API.
10. Restringir CORS ao domínio do frontend em produção.

---

## Autor

**Pablo Gabriel**

- GitHub: [@pgabrielsw](https://github.com/pgabrielsw)
- Repositório: [pgabrielsw/todosimples](https://github.com/pgabrielsw/todosimples)

Projeto desenvolvido para fins de estudo de **REST APIs** e **Spring Boot**.
