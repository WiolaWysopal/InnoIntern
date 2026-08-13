# `delusse.me` — Collaborative Digital Archive

Collaborative digital archive platform built with:

- Nx Monorepo
- NestJS microservices
- Next.js
- Prisma + PostgreSQL
- Redis
- Socket.IO
- Docker

## 🎬 DEMO



https://github.com/user-attachments/assets/8597e3ea-7f92-4fa9-9d6d-56c61a6e5325



https://github.com/user-attachments/assets/037e0dc3-0538-4034-8718-73b7f487155c




## PR#1: Project Setup and Infrastructure

1.  Create **Dockerfile** for nest microservices:

```yaml
# EXAMPLE - auth_microservice/Dockerfile
FROM node:20-alpine
WORKDIR /app

# Copy necessary root files for NX monorepo
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./
COPY apps/auth_microservice ./apps/auth_microservice

# Install dependencies
RUN npm install

# Run the microservice directly via NX
CMD ["npx", "nx", "serve", "auth_microservice", "--host", "0.0.0.0"]

```

**Explanation**:

- `Base image`: `node:20-alpine` is lightweight and contains Node.js 20. Good for production or dev.

- `WORKDIR: /app` – this is where your code lives inside the container.

- Copy files:

  - `package*.json` → root dependencies (NX + NestJS).

  - `nx.json` + `tsconfig.base.json` → NX monorepo configuration.

  - `apps/auth_microservice` → the microservice’s source code.

- Install dependencies: `npm install` installs everything needed for NX + NestJS.

- Start command: `nx serve auth_microservice` runs the microservice directly.

- `--host 0.0.0.0` ensures the service is reachable from outside the container.

2. Create **docker-compose.yml** file that containts configurations for all microservices on Docker:

```yml
auth:
  build:
    context: .
    dockerfile: apps/auth_microservice/Dockerfile
  ports:
    - '3002:3000'
  environment:
    - PUBLIC_PORT=3002
```

**Explanation**:

- Service name: `auth` – corresponds to the auth microservice.

- `Build`: points to the Dockerfile of the microservice.

- `Ports`: maps internal port `3000` (default NestJS port) to host port `3002`.

- `Environment`: optional `env` variables like `PUBLIC_PORT`. Could be used inside the app for configuration.

2.  Docker ports:

- `3001` - microservice name: `core_microservice`; run command: `docker compose up core`
- `3002` - microservice name: `auth_microservice`; run command: `docker compose up auth`
- `3003` - microservice name: `notifications_consumer_microservice`; run command: `docker compose up notifications`
- `3000` - microservice name: `client_app`; run command: `docker compose up client`

  **DOCKER RUNNING**

  ```bash
  <!-- BEING IN PROJECT ROOT DIRECTORY -->
  [...]\intern_project > docker compose up
  ```

  This command runs every container specified in **docker-compose.yml** file.

  If you want to build container, use the following command:

  ```bash
  docker build -t <container's name> -f <path to app's Dockerfile> <context>
  ```

  for example:

  ```bash
  docker build -t client_app -f apps/client_app/Dockerfile .
  ```

  **DOCKER URLs**

  ```yml
  http://localhost:3001 -> core_microservice
  http://localhost:3002 -> auth_microservice
  http://localhost:3003 -> notifications_consumer_microservice
  http://localhost:3000 -> client_app
  ```

3. Add `.gitignore`, `.env` and `.env.example`files:

   1. Create `.env` and `.env.example` files
   2. Modify `.gitignore` file by adding `.env` and `.env.example` files

4. Add GitHub Actions workflow:
   1. Create `yml` file in `.github/workflows` (sample file: `setup.yml`).
   2. Do one of action mentioned in `on` section of workflow.
   3. Check `Action` bookmark to see if it works.

## PR#2.1: Core Microservice Foundation part 1

**Why Prisma?**

Prisma was chosen as the ORM for the project to provide a type-safe database client, facilitate code-first migrations, and ensure consistent schema management across microservices in the NX monorepo.

**Installation**

1. Install Prisma and the client with pinned versions due to Node.js compatibility across the NX monorepo:

```bash
npm install prisma@5.10.2 @prisma/client@5.10.2
```

2. Check the installed version:

```bash
npx prisma -v
```

3. Initialize Prisma:

```bash
npx prisma init
```

**Prisma Locations**

Prisma was initialized in root directory because I want it to be global available in project.

**PostgreSQL Database**

After initialization, a PostgreSQL database was set up in DBeaver:

```bash
Database type: PostgreSQL
Host: localhost
Port: 5432
Database: postgres
Authentication: Username/password
Username: postgres
Password: ********
```

**Prisma Schema**

The `schema.prisma` file in `packages/db/prisma` defines the following entities and relationships:

- Core entities:

  - `User`, `Account`, `Profile`, `Post`, `Comment`, `Asset`, `Chat`, `Message`, `Notification`

- `Many-to-many` relationships:
  - `PostAsset`, `ProfileFollow`, `ChatParticipant`, `MessageAsset`, `PostLike`, `CommentLike`, `ProfileToProfileConfiguration`

**Migrations**

Migrations ensure the database schema is always in sync with the Prisma schema. Create and apply migrations using:

```bash
npx prisma migrate dev --name <migration_name>
```

After running migrations, all tables are visible in **DBeaver**, and the database is ready for use by the microservices.

**Generating Prisma Client**

Generate the Prisma Client in each microservice to enable database queries from NestJS services:

```bash
npx prisma generate
```

The generated client provides type-safe queries and auto-completion for all entities defined in the schema.

## PR#2.2: Core Microservice Foundation part 2

**NestJS Modules, Services, and Controllers**

- Modules (`*.module.ts`)

  Modules are responsible for organizing related parts of the application into cohesive blocks. Each module groups its controllers and services, defining which providers are available and which components can be imported by other modules.

- Services (`*.service.ts`)

  Services contain the business logic and handle data access. They interact with the database (through Prisma, for example) and provide reusable methods for controllers.

- Controllers (`*.controller.ts`)

  Controllers handle incoming HTTP requests, map them to service methods, and return responses. They are the interface between the outside world (e.g., API consumers) and the service layer.

**How Modules, Services, and Controllers Work Together**

A typical flow:

```bash
HTTP request → Controller → Service → Prisma/Database → Service → Controller → HTTP response
```

1. The controller receives the request.
2. It calls the appropriate service method.
3. The service interacts with the database via Prisma.
4. The result is returned back through the service to the controller, which sends it to the client.

**Why Dedicated Folders for Each Feature**

I created separate folders for each feature (e.g., `auth.module.ts`, `auth.service.ts`, `auth.controller.ts`) because:

- It keeps related logic together and improves code readability.
- It avoids clutter in the root apps/ folders.
- It allows independent testing and scaling of each module.
- Each module can be imported where needed without circular dependencies or confusion.

**Prisma Migration & Docker**

To deploy the database schema and start the service in Docker, we use the command in `docker-compose.yml`:

```bash
command: sh -c "npx prisma migrate deploy --schema=./packages/db/prisma/schema.prisma && npx nx serve core_microservice --host 0.0.0.0"
```

- This ensures migrations run before the application starts, so the database is always up-to-date.
- Eliminates errors like `P2001` or missing tables during container startup.
- Simplifies Docker setup: one command handles both database migration and service launch.

**Health Endpoints**

While basic modules were establishing, I created basic `/endpoints` to test them:

```bash
core_microservice/src/users

HEALTH endpoints:
DOCKER
http://localhost:3001/auth/health
http://localhost:3001/users/health
http://localhost:3001/posts/health
http://localhost:3001/comments/health
http://localhost:3001/chats/health
http://localhost:3001/notifications/health

LOCALHOST
http://localhost:3000/auth/health
http://localhost:3000/users/health
http://localhost:3000/posts/health
http://localhost:3000/comments/health
http://localhost:3000/comments/health
http://localhost:3000/chats/health
http://localhost:3000/notifications/health
```

`/Endpoints` above were tested in Postman.

## PR#2.3: Core Microservice Foundation part 3

### Implementation basic CRUD operation

**Core Microservice**

- added Swagger:

  - NX - localhost:3000/swagger
  - DOCKER - http://localhost:3001/swagger - `core_microservice`

- In Swagger testen the following endpoints:
  ```bash
  GET/users/health   - service health check
  POST/users         - creating new user
  GET/users          - get all users
  GET/users/{id}     - get one user by id
  PATCH/users/{id}   - update user by id
  DELETE/users/{id}  - delete user by id
  ```
- To test the `users` endpoints you can use the followind inputs:

  - test `POST/users`

  ```bash
  POST /users        - create new user
  {
    "email": "test1@example.com",
    "passwordHash": "hashed_password_example_12345",
    "username": "testuser1",
    "displayName": "Test User",
    "birthday": "2000-01-01"
  }
  ```

  - to test `GET/user` endpoint you have to click _Execute_ button - Swagger returns all lists of users or an empty array.

  - To test `GET/user/{id}` you need to copy the id field e.g. from the `GET/user` endpoint and click _Excecute_.

  - To test `PATCH/user/{id}` you need to copy the user id field, e.g. from the `GET/user` (endpoint), and enter the modifying data in the Edit Value field and click _Excecute_, e.g.:

  ```bash
  {
    "role": "Admin"
  }
  ```

  - To test `DELETE/user/{id}` you need to copy the id field e.g. from the `GET/user ()` endpoint and click _Excecute_.

  **Comments Module**

  `Comments` Module Endpoints test:

  ```bash
    1. GET /comments/health -> press Execute Button

    2. POST /comments
    Required parameters: userId and profileId - you can get it from GET /users Endpoint.
    Sample Body:
    POST_UUID - you can get it from
    {
      "postId": "POST_UUID", -> you can get it from POST /posts (Create post endpoint)
     "content": "First Comment"
    }

    3. GET /comments
    Required parameters:
    postId - you can get it from POST /posts (Create post endpoint), parentCommentId (you can set 'null' value), x-profile-id - you can get it from GET /users Endpoint

    4. GET /comments/{id}
    Required parameter: id - youcan get it from GET /comments

    5. PATCH /comments/{id}
    Required parameters:
    userId and profileId - you can get it from GET /users Endpoint
    id - id comment, you can retrieve it from GET /comments Endpoint
    Request body:
    {
      "content": "Chagned Comment 123"
    }

    6. DELETE /comments/{id}
    Required parameters:
    userId and profileId - you can get it from GET /users Endpoint
    id - id comment, you can retrieve it from GET /comments Endpoint
  ```

  **Notifications Module**

  ```bash
    1. GET /notifications/health - just press Execute button

    2. POST /notifications
    Required parameters:
    userId - you can retrieve it from GET /users
    Request Body:
    {
      "type": "INFO",
      "title": "Test",
      "message": "Hello"
    }

    3. GET /notifications
    Required parameters:
    userId - you can retrieve it from GET /users

    4. GET/notifications/{id}
    required parameters:
    userId - you can retrieve it from GET /users
    id - notifications id; you can get it from GET  /notifications

    5. PATCH /notifications/{id}
    required parameters:
    userId - you can retrieve it from GET /users
    id - notifications id; you can get it from GET  /notifications

    Request Body:
    {
       "isRead": true,
       "title": "Patched notifications",
       "message": "Patched Hello"
    }

    6. DELETE /notifications/{id}
    required parameters:
    userId - you can retrieve it from GET /users
    id - notifications id; you can get it from GET  /notifications
  ```

  **Chats Module**

  ```bash
  1. GET /chats/health
  Required parameters:
  There are no parameters you have to pass; just press Execute button.

  2. POST /chats
  Required parameters:
  userId and profileId - you can get it from GET /users Endpoint
  Request Body:
  {
    "name": "Test chat",
    "description": "Chat created from Swagger",
    "type": "private",
    "participantProfileIds": [
      "profileId_OF_ANOTHER_USER"
    ]
  }

  3. GET /chats
  Required parameters:
  userId - you can get it from GET /users Endpoint

  4. GET /chats/{id}
  Reqired parameters:
  chatId, profileId - you can get it from GET /chats Endpoint

  5. PATCH /chats/{id}
  Required parameters:
  chatId, profileId, userId - you can retrieve it from GET /chats/{id} Endpoint
  WARNING: To modify chats, one of Users must have an 'Admin' role (ERROR: 403 - Admin role reqired)
  Request Body (przykład):
  {
    "name": "Patched chat name",
    "description": "Updated via Swagger",
    "type": "group"
  }

  6. DELETE /chats/{id}
  Reqired parameters:
  chatId, profileId - you can get it from GET /chats Endpoint
  ```

  **Messages Module**

  ```bash
  1. GET /messages/health
  Required parameters:
  There are no parameters you have to pass; just press Execute button.

  2. POST /messages
  Required parameters:
  userId and profileId - you can get it from GET /users Endpoint
  chatId - you tak take it from GET /chats
  Request Body:
  {
    "chatId": "CHAT_ID",
    "content": "Hello from Swagger!",
    "replyToMessageId": null
  }

  3. GET /messages
  Required parameters:
  chatId, profileId - you can get it from POST /messages Endpoint

  4. GET /messages/{id}
  Reqired parameters:
  id, profileId - you can get it from GET /messages Endpoint

  5. PATCH /messages/{id}
  Required parameters:
  id, profileId, userId - you can retrieve it from GET /messages and POST /messages Endpoints
  WARNING: Only the author of the message can edit it (existing.profileId == x-profile-id); otherwise: 403 Access denied. Cannot edit deleted message (deleted=true) -> 400 Cannot edit deleted message.
  Reques tBody:
  {
    "content": "Edited in Swagger"
  }

  6. DELETE /messages/{id}
  Reqired parameters:
  id, profileId, userId - you can retrieve it from GET /messages and POST /messages Endpoints

  ```

  **Posts Module**

  ```bash
  1. GET /posts/health
    1. Create User in Auth Microservice POST /internal/auth/register endpoint
    2. Copy accessToken
    3. Paste it in Core Microservice Bearer Token in Swagger (Authorize option)
    4. Click "Try it out" in GET /posts/health endpoint

  2. GET /posts/feed - get feed based on follows
     Just click "Try it out" button

  3. GET /posts/search - search posts content
     Write some string in q section and click "Try it out" button

  4. POST /posts - create post
     Just click "Try it out" button

  5. GET /posts - get posts list
     Just click "Try it out" button

  6. GET /posts/{id} - get post by id
     1. Take post id from GET /posts endpoint
     2. Paste it in {id} section
     3. Click "Try it out" button

  7. PATCH /posts/{id} - update post
     1. Take post id from GET /posts endpoint
     2. Paste it in {id} section
     3. Type new post content
     4. Click "Try it out" button

  8. DELETE /posts/{id} - delete post
     1. Take post id from GET /posts endpoint
     2. Paste it in {id} section
     3. Click "Try it out" button

  9. POST /posts/{id}/archive - archive post
     1. Take post id from GET /posts endpoint
     2. Paste it in {id} section
     3. Click "Try it out" button

  10. POST /posts/{id}/unarchive - unarchive post
     1. Take post id from GET /posts endpoint
     2. Paste it in {id} section
     3. Click "Try it out" button
  ```

**Auth Microservice**

- Added swagger - available at `http://localhost:3002/swagger`

- To test `auth microservice` you can use the following inputs:

  ```bash
  1. GET /internal/auth/health -> just press Execute

  2. POST /internal/auth/register

  {
    "email": "test@example.com",
    "password": "StrongPass123!",
    "username": "testuser",
    "birthday": "2000-01-15"
  }

  3. POST /internal/auth/login

  {
    "email": "test@example.com",
    "password": "StrongPass123!"
  }

  4. POST /internal/auth/refresh

  {
    "refreshTokenId": "PASTE_REFRESH_TOKEN" - you can take it from /login or /register answer
  }

  5. POST /internal/auth/validate

  {
    "accessToken": "PASTE_ACCESS_TOKEN" - - you can take it from /login answer
  }

  6. POST /internal/auth/logout

  {
    "refreshTokenId": "PASTE_REFRESH_TOKEN_ID"
  }
  ```

### CORS

**CORS** defines which external domains (origins) are allowed to access API, and under what rules (methods, headers, credentials). It is essential for browser security, preventing unauthorized websites from making requests to backend while still allowing trusted frontends to communicate with it.

### Security Middleware

**Security Middleware** adds automatic protection to application by setting safe HTTP headers, blocking common attack vectors (like XSS or clickjacking), and enforcing best security practices without requiring manual handling in each controller.

### Request Logging

**Request Logging** records incoming requests and their responses (method, URL, status code, duration), which helps with debugging, monitoring performance, and tracing issues in production when something is going wrong.

### Global Error Handling

**Global Error Handling** centralizes how errors are caught and returned to the client, ensuring consistent error responses, proper HTTP status codes, and preventing internal implementation details or sensitive information from being exposed.

## PR#3: Authentication Microservice

### Redis

- Added only for docker, because REDIS is not part of Node infrastructure
- App connects with REDIS via `redis://localhost:6379`

**Redis** (**_REmote DIctionary Server_**) is a very fast in-memory key–value data store.
It is commonly used as a cache, session store, or message broker in backend applications.

#### Why is Redis so fast?

- Data is stored in RAM, not on disk
- Simple `{key : value}` access
- No SQL queries, no joins
- Most operations are `O(1)` complexity

#### Supported Data Types

Redis supports multiple data types:

- **String** – tokens, flags
- **Hash** – user data
- **List** – queues
- **Set** – unique values
- **Sorted Set** – rankings, scores
- **Pub/Sub** – messages and events

#### Common use cases

- Cache:
  - store frequently used data to reduce database calls
- Sessions & Authentication:
  - user sessions
  - refresh tokens
  - JWT blacklists
- Rate limiting:
  - limit number of requests per user/IP
- Queues & Background jobs:
  - email sending
  - async processing

### JWT

`JWT` (JSON Web Token) is used to authenticate users in a stateless way.

After a successful login, the backend issues a signed access token that:

- identifies the user,
- can be sent with each HTTP request,
- does not require server-side session storage.

JWT allows the system to:

- scale easily (no session state on the server),
- securely verify the identity of the caller,
- share authentication between multiple microservices.

### NestJS Passport

Passport is used as a standardized authentication layer in the NestJS application.

It provides:

- a unified mechanism for handling authentication strategies,
- reusable guards that protect HTTP routes,
- clean separation between authentication logic and business logic.

Using **Passport** allows the application to:

- easily plug in different authentication methods (`JWT`, `OAuth`, etc.),
- enforce authentication consistently across routes.

**Passport JWT Strategy**

The JWT strategy defines how access tokens are validated.

It is responsible for:

- extracting the JWT from the Authorization: Bearer header,
- verifying the token signature and expiration,
- mapping the token payload to an authenticated user object (req.user).

This ensures that:

- only valid and non-expired tokens can access protected endpoints,
- authentication logic is centralized and reusable.

Endpoint `GET /internal/auth/me` validates the token and returns user data based on the JWT payload.

### AuthBearer

Bearer Authentication is used to document and test secured endpoints via Swagger.

It allows:

- sending JWT access tokens using the standard HTTP Authorization header,
- testing protected endpoints directly from Swagger UI,
- clearly marking which routes require authentication.

This improves:

- developer experience,
- API clarity,
- correctness when integrating frontend or other services.

### JWT Authentication – Integration Test (Auth ↔ Core)

Test verifies end-to-end JWT authentication between the Auth microservice and the Core microservice.

**Purpose**

The goal of this test is to confirm that:

- the `Auth` microservice correctly issues and validates JWT access tokens,
- the `Core` microservice protects routes using a guard,
- token validation is delegated to the `Auth` microservice (`Core` does not know the JWT secret),
- only authenticated requests can access protected endpoints.

**Test Scenario**

1. A user authenticates via the `Auth` microservice and receives a valid JWT access token.
2. The access token is sent to the `Core` microservice using the standard `Authorization: Bearer <token>` HTTP header.
3. The `Core` microservice forwards the token to the `Auth` microservice for validation.
4. If the token is valid, the request is authorized and user context is attached to the request.

**Example Request**

- `<ACCESS_TOKEN>` can be taken from `Auth` microservice `POST
/internal/auth/register` endpoint.
- `3001` - `Core` microservice port

```bash
   curl -i http://localhost:3001/protected \
     -H "Authorization: Bearer <ACCESS_TOKEN>"
```

**Expected Result**

Successful response (200 OK):

```bash
{
  "ok": true,
  "user": {
    "userId": "...",
    "profileId": "..."
  }
}
```

**Failure cases:**

- Missing token - 401 Unauthorized
- Invalid or expired token - 401 Unauthorized

**Outcome**

A successful response confirms that:

- JWT authentication is correctly implemented,
- protected routes in the Core microservice are secured,
- inter-service authentication works as intended.

### Google OAuth

The Auth Microservice supports authentication via Google OAuth 2.0 using **Passport** strategy `passport-google-oauth20`.

After successful authentication, the service issues:

- `accessToken` (JWT)
- `refreshTokenId` (stored in Redis session)

The accessToken can be used to access protected endpoints in both:

- `Auth Microservice`
- `Core Microservice`

#### Environment Variables

Add the following variables to `.env.docker` (used by the **auth** service):

```bash
GOOGLE_CLIENT_ID=google_client_id_set_in_google_console
GOOGLE_CLIENT_SECRET=google_client_secret_set_in_google_console
GOOGLE_CALLBACK_URL=google_callback_url_set_in_google_console
```

**The callback URL must exactly match the one configured in Google Cloud Console → OAuth 2.0 Client → Authorized redirect URIs.**

#### OAuth Flow

1. Start Google Login

   Open in browser: http://localhost:3002/internal/auth/google.
   The user will be redirected to Google authentication screen.

2. Google Redirect Callback

   After successful login and consent, Google redirects to `/internal/auth/google/callback`.

   The Auth Microservice:

   - validates Google profile

   - creates a new user (if not exists)

   - creates an account with provider = 'google'

   issues:

   - accessToken

   - refreshTokenId

   Example response:

   ```bash
   {
     "accessToken": "<JWT_ACCESS_TOKEN>",
     "refreshTokenId": "<REFRESH_TOKEN_ID>"
   }
   ```

#### Testing the Issued Token

1. Test Auth Protected Endpoint

   ```bash
   curl -i http://localhost:3002/internal/auth/me \
     -H "Authorization: Bearer <JWT_ACCESS_TOKEN>"
   ```

   Expected result:

   ```bash
   {
     "id": "user-id"
   }
   ```

2. Test Core Protected Endpoint

   ```bash
   curl -i http://localhost:3001/protected \
     -H "Authorization: Bearer <JWT_ACCESS_TOKEN>"
   ```

   Expected result:

   ```bash
   {
     "ok": true,
     "user": {
       "userId": "...",
       "profileId": "..."
     }
   }
   ```

#### Architecture Notes

- JWT signing and validation are handled by the Auth Microservice.
- The Core Microservice does not know the JWT secret.
- Core delegates token validation to Auth via HTTP (`/internal/auth/validate`).
- Refresh tokens are stored in Redis with TTL-based session management.

#### Error Scenarios

| Scenario              | Expected Result    |
| --------------------- | ------------------ |
| Missing token         | `401 Unauthorized` |
| Invalid token         | `401 Unauthorized` |
| Expired token         | `401 Unauthorized` |
| Redirect URI mismatch | Google OAuth error |

## PR #4: Posts Management System (Backend)

### File Upload Testing (Assets Module)

To test the file upload functionality in the Core Microservice, follow the steps below:

1. Go to the Auth Microservice Swagger

   ```bash
   http://localhost:3002/swagger
   ```

2. Register a new user using:

   ```bash
   POST /internal/auth/register
   ```

3. Log in using:

   ```bash
   POST /internal/auth/login
   ```

4. Copy the returned `accessToken` from the login response:

   1. Open the Core Microservice Swagger
      → http://localhost:3001/swagger (Docker)
      → http://localhost:3000/swagger (NX)
   2. Click the `Authorize` button and paste the copied `accessToken`.

5. Verify that authentication works by testing:
   ```bash
   GET /posts/health
   ```
6. Go to the `Assets` section and select:

   ```
   POST /assets/upload
   ```

7. Click Try it out, then:

   1. Choose one or more image or video files
   2. `Click Execute`
   3. If the upload is successful, the response will contain:
      - asset metadata
      - generated file name
      - file path
      - public URL
      - total number of uploaded files

8. If needed, uploaded files can be accessed via:

   ```bash
   http://localhost:3001/uploads/posts/{fileName}
   ```

## PR #5: User Interactions and Following (Backend)

### Testing Follows Module

```bash

Auth Microservice setup:

POST /internal/auth/register
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!",
  "username": "testuser",
  "birthday": "2000-01-15"
}

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Repeat the register step and create a second user.

For the second user create a private profile (isPublic = false).
You can update profile visibility using PATCH /users endpoint.
By default every user has public profile.

Copy selected accessToken and paste it into Authorize field in Core Microservice.

Use GET /users endpoint to retrieve users list (there should be 2 users).
Remember their profileIds.

FOLLOW ENDPOINTS TESTING:

1. GET /follows/health
   Required parameters:
   There are no parameters you have to pass; just press Execute button.

2. POST /follows/{profileId}
   Required parameters:
   profileId - you can get it from GET /users endpoint

   Steps:
   1. Authorize with User A token.
   2. Paste profileId of User B.
   3. Press Execute.

   Description:
   Creates follow (public profile) or follow request (private profile).

3. DELETE /follows/{profileId}
   Required parameters:
   profileId - you can get it from GET /users endpoint

   Steps:
   1. First create relation using POST /follows/{profileId}.
   2. Authorize with User A token.
   3. Paste same profileId of User B.
   4. Press Execute.

   Description:
   Removes follow or pending follow request.

4. GET /follows/requests/pending
   Required parameters:
   There are no parameters; user is taken from accessToken.

   Steps:
   1. Ensure User B profile is private (isPublic = false).
   2. Login as User A.
   3. Execute POST /follows/{profileIdB}.
   4. Switch token in Authorize to User B.
   5. Press Execute.

   Description:
   Returns pending follow requests for logged in user.

5. POST /follows/requests/{followId}/accept
   Required parameters:
   followId - you can get it from GET /follows/requests/pending endpoint

   Steps:
   1. Authorize with User B token (private profile owner).
   2. Paste followId.
   3. Press Execute.

   Description:
   Accepts follow request.

   WARNING:
   followId is ID from profiles_follows table (NOT profileId).

6. POST /follows/requests/{followId}/reject
   Required parameters:
   followId - you can get it from GET /follows/requests/pending endpoint

   Steps:
   1. Authorize with User B token.
   2. Paste followId.
   3. Press Execute.

   Description:
   Rejects follow request.

7. GET /follows/followers/{profileId}
   Required parameters:
   profileId - you can get it from GET /users endpoint

   Steps:
   1. Ensure accepted relation exists:
      - public profile → after POST /follows/{profileId}
      - private profile → after accept request
   2. Paste profileId of observed profile.
   3. Press Execute.

   Description:
   Returns followers list.

8. GET /follows/following/{profileId}
   Required parameters:
   profileId - you can get it from GET /users endpoint

   Steps:
   1. Ensure accepted follow relation exists.
   2. Paste profileId of observer profile.
   3. Press Execute.

   Description:
   Returns following list.
```

### Testing Post Like Feature in Post Module

```bash

Auth Microservice setup:

POST /internal/auth/register
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!",
  "username": "testuser",
  "birthday": "2000-01-15"
}

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Copy selected accessToken and paste it into Authorize field in Core Microservice.

POST LIKE ENDPOINTS TESTING:

1. POST /posts/{id}/like
   Required parameters:
   id - you can get it from POST /posts or GET /posts endpoint

   How to test:
   1. Authorize with valid user token.
   2. Paste existing postId.
   3. Press Execute.

2. DELETE /posts/{id}/like
   Required parameters:
   id - use existing postId

   How to test:
   1. Authorize with valid user token.
   2. Paste same postId.
   3. Press Execute.
```

### Testing Comment Like Feature in Comment Module

```bash

Auth Microservice setup:

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Copy selected accessToken and paste it into Authorize field in Core Microservice.

Use existing commentId for testing.
If you do not have comment:
- find existing post
- create comment using POST /comments
- copy commentId

COMMENT LIKE ENDPOINTS TESTING:

1. POST /comments/{id}/like
   Required parameters:
   id - you can get it from POST /comments or GET /comments endpoint

   How to test:
   1. Authorize with valid user token.
   2. Paste existing commentId.
   3. Press Execute.

   Validation:
   - Execute again → "Comment already liked"
   - Use random UUID → "Comment not found"

2. DELETE /comments/{id}/like
   Required parameters:
   id - use existing commentId

   How to test:
   1. Authorize with valid user token.
   2. Paste same commentId.
   3. Press Execute.

   Validation:
   - Execute again → "Comment like not found"
   - Use random UUID → "Comment not found"
```

### Testing Follow Feature in Follow Module

```bash

Auth Microservice setup:

POST /internal/auth/register
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!",
  "username": "testuser",
  "birthday": "2000-01-15"
}

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Repeat the register step and create a second user.

For the second user create a private profile (isPublic = false).
You can update profile visibility using PATCH /users endpoint.
By default every user has public profile.

Copy selected accessToken and paste it into Authorize field in Core Microservice.

Use GET /users endpoint to retrieve users list.
Remember profileIds of both users.

FOLLOW ENDPOINTS TESTING:

1. GET /follows/health
   Required parameters:
   There are no parameters you have to pass; just press Execute button.

2. POST /follows/{profileId}
   Required parameters:
   profileId - you can get it from GET /users endpoint

   How to test:
   1. Authorize with User A token.
   2. Paste User B profileId.
   3. Press Execute.

   Validation:
   - Public profile → follow should be created
   - Private profile → follow request should be created

3. DELETE /follows/{profileId}
   Required parameters:
   profileId - use existing User B profileId

   How to test:
   1. First create relation using POST /follows/{profileId}.
   2. Authorize with User A token.
   3. Paste same profileId.
   4. Press Execute.

   Validation:
   - Existing follow should be removed
   - Existing pending request should be removed

4. GET /follows/requests/pending
   Required parameters:
   There are no parameters; user is taken from accessToken

   How to test:
   1. Ensure User B profile is private.
   2. Authorize with User A token.
   3. Execute POST /follows/{profileIdB}.
   4. Switch Authorize token to User B.
   5. Press Execute.

5. POST /follows/requests/{followId}/accept
   Required parameters:
   followId - you can get it from GET /follows/requests/pending endpoint

   How to test:
   1. Authorize with User B token.
   2. Paste followId.
   3. Press Execute.

   Validation:
   - followId must be record id from profiles_follows table
   - profileId should not be used here

6. POST /follows/requests/{followId}/reject
   Required parameters:
   followId - you can get it from GET /follows/requests/pending endpoint

   How to test:
   1. Authorize with User B token.
   2. Paste followId.
   3. Press Execute.

7. GET /follows/followers/{profileId}
   Required parameters:
   profileId - you can get it from GET /users endpoint

   How to test:
   1. Ensure accepted relation exists.
   2. Paste observed profileId.
   3. Press Execute.

   Validation:
   - Public profile → relation should exist after POST /follows/{profileId}
   - Private profile → relation should exist after accept

8. GET /follows/following/{profileId}
   Required parameters:
   profileId - you can get it from GET /users endpoint

   How to test:
   1. Ensure accepted follow relation exists.
   2. Paste observer profileId.
   3. Press Execute.
```

### Testing Post Like Feature in Post Module

```bash

Auth Microservice setup:

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Copy selected accessToken and paste it into Authorize field in Core Microservice.

Use existing postId for testing.
You can get it from:
- POST /posts
- GET /posts

POST LIKE ENDPOINTS TESTING:

1. POST /posts/{id}/like
   Required parameters:
   id - you can get it from POST /posts or GET /posts endpoint

   How to test:
   1. Authorize with valid user token.
   2. Paste existing postId.
   3. Press Execute.

   Validation:
   - Execute again → "Post already liked"
   - Use random UUID → "Post not found"

2. DELETE /posts/{id}/like
   Required parameters:
   id - use existing postId

   How to test:
   1. Authorize with valid user token.
   2. Paste same postId.
   3. Press Execute.

   Validation:
   - Execute again → "Post like not found"
   - Use random UUID → "Post not found"
```

### Testing Comment Feature in Comment Module

```bash

Auth Microservice setup:

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Copy selected accessToken and paste it into Authorize field in Core Microservice.

Use existing postId for testing parent comment creation.
You can get it from:
- POST /posts
- GET /posts

COMMENT ENDPOINTS TESTING:

1. POST /comments
   Required parameters:
   There are no URL parameters

   Request Body:
   {
     "postId": "POST_ID",
     "content": "Test comment from Swagger"
   }

   How to test:
   1. Authorize with valid user token.
   2. Paste existing postId into request body.
   3. Press Execute.

   Validation:
   - Comment should be created
   - Use random postId → "Post not found"

2. POST /comments
   Required parameters:
   There are no URL parameters

   Request Body:
   {
     "postId": "POST_ID",
     "parentCommentId": "PARENT_COMMENT_ID",
     "content": "Nested comment from Swagger"
   }

   How to test:
   1. First create parent comment.
   2. Copy parentCommentId.
   3. Paste postId and parentCommentId into request body.
   4. Press Execute.

   Validation:
   - Nested comment should be created
   - Use random parentCommentId → parent comment validation error

3. PATCH /comments/{id}
   Required parameters:
   id - you can get it from POST /comments endpoint

   Request Body:
   {
     "content": "Updated comment content"
   }

   How to test:
   1. Authorize with valid user token.
   2. Paste existing commentId.
   3. Update content.
   4. Press Execute.

   Validation:
   - Comment content should be updated
   - Use random UUID → "Comment not found"

4. DELETE /comments/{id}
   Required parameters:
   id - you can get it from POST /comments endpoint

   How to test:
   1. Authorize with valid user token.
   2. Paste existing commentId.
   3. Press Execute.

   Validation:
   - Comment should be removed
   - Use random UUID → "Comment not found"
```

### Testing Comment Like Feature in Comment Module

```bash

Auth Microservice setup:

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Copy selected accessToken and paste it into Authorize field in Core Microservice.

Use existing commentId for testing.
If you do not have comment:
- find existing post
- create comment using POST /comments
- copy commentId

COMMENT LIKE ENDPOINTS TESTING:

1. POST /comments/{id}/like
   Required parameters:
   id - you can get it from POST /comments or GET /comments endpoint

   How to test:
   1. Authorize with valid user token.
   2. Paste existing commentId.
   3. Press Execute.

   Validation:
   - Execute again → "Comment already liked"
   - Use random UUID → "Comment not found"

2. DELETE /comments/{id}/like
   Required parameters:
   id - use existing commentId

   How to test:
   1. Authorize with valid user token.
   2. Paste same commentId.
   3. Press Execute.

   Validation:
   - Execute again → "Comment like not found"
   - Use random UUID → "Comment not found"
```

### Testing Profile Visibility Control in Users Module

```bash

Auth Microservice setup:

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Copy selected accessToken and paste it into Authorize field in Core Microservice.

Use existing user/profile data from GET /users endpoint.

PROFILE VISIBILITY ENDPOINT TESTING:

1. PATCH /users
   Required parameters:
   There are no URL parameters; user is taken from accessToken

   Request Body:
   {
     "isPublic": false
   }

   How to test:
   1. Authorize with valid user token.
   2. Set isPublic to false.
   3. Press Execute.

   Validation:
   - Profile should become private

2. PATCH /users
   Required parameters:
   There are no URL parameters; user is taken from accessToken

   Request Body:
   {
     "isPublic": true
   }

   How to test:
   1. Authorize with valid user token.
   2. Set isPublic to true.
   3. Press Execute.

   Validation:
   - Profile should become public
```

### Testing Mentions in Comment Module

```bash

Auth Microservice setup:

POST /internal/auth/login
Request Body:
{
  "email": "test@example.com",
  "password": "StrongPass123!"
}

Copy selected accessToken and paste it into Authorize field in Core Microservice.

Use existing postId and existing username for testing.

MENTIONS TESTING:

1. POST /comments
   Required parameters:
   There are no URL parameters

   Request Body:
   {
     "postId": "POST_ID",
     "content": "Hello @existing_username"
   }

   How to test:
   1. Authorize with valid user token.
   2. Paste existing postId.
   3. Use valid username in comment content.
   4. Press Execute.

   Validation:
   - Comment should be created with mention inside content
   - Mentioned user should be parsed correctly if mention handling is implemented in service logic

2. PATCH /comments/{id}
   Required parameters:
   id - you can get it from POST /comments endpoint

   Request Body:
   {
     "content": "Updated comment with @existing_username"
   }

   How to test:
   1. Authorize with valid user token.
   2. Paste existing commentId.
   3. Update content with mention.
   4. Press Execute.

   Validation:
   - Updated content should be saved
   - Mention should be parsed correctly if mention handling is implemented in update logic
```

## PR #6: Real-time Features (Backend)

`Socket.IO` enables real-time, bidirectional communication between the client and the server. Unlike traditional HTTP requests (`request → response`), a socket connection stays open, allowing the server to push updates instantly without the client needing to poll for changes.

In this application, Socket.IO is used to power the chat system, which means:

- messages are delivered instantly to all participants
- updates (edit/delete) are propagated in real time
- users can receive live events like typing indicators or notifications

This approach provides a responsive, real-time user experience, which is essential for features like chat, notifications, and live updates.

```bash
SOCKET.IO TESTING:

Required parameters:

- token - accessToken
- chatId - chatId
- assetIds - assetID

You can get them from Swagger.


1. Register test user:
   POST /internal/auth/register

2. Login and get accessToken:
   POST /internal/auth/login

3. Prepare test data:
   - copy accessToken
   - get existing chatId for this user
   - (optional) get existing assetId

4. Configure socket test file:
   - open socket-test.js
   - paste accessToken
   - paste chatId
   - (optional) paste assetIds

5. Run test:
   node socket-test.js

6. While socket is running, test notifications:
   - open Swagger
   - call POST /notifications with same user token

   Example body:
   {
     "type": "INFO",
     "title": "Test notification",
     "message": "Hello from realtime notification test"
   }


EXPECTED EVENT FLOW:

After running the test, events should appear in the following order:

1. chat:joined
2. message:created
3. message:updated
4. message:deleted
5. notification:new (after calling POST /notifications)


VALIDATION:

- message:created → new message is emitted
- message:updated → message content changes and isEdited = true
- message:deleted → message is removed (only messageId + chatId returned)
- notification:new → notification is emitted to connected user in real-time


IMPORTANT:

- socket-test.js must be running BEFORE calling POST /notifications
- notification is emitted only to connected user


SAMPLE OUTPUT:

node socket-test.js
Connected: <socket_id>

chat:joined: {
  chatId: '<chat_id>',
  profileId: '<profile_id>'
}

message:created: {
  id: '<message_id>',
  content: 'Hello from socket test',
  isEdited: false,
  deleted: false
}

message:updated: {
  id: '<message_id>',
  content: 'Edited from socket test',
  isEdited: true
}

message:deleted: {
  messageId: '<message_id>',
  chatId: '<chat_id>'
}

notification:new: {
  id: '<notification_id>',
  type: 'INFO',
  title: 'Test notification',
  message: 'Hello from realtime notification test'
}
```

## PR #7: Client Application Foundation

### Client Application (Next.js)

Frontend application built with Next.js (App Router) and TypeScript.  
Provides authentication flow, basic UI, and integration with backend microservices.

---

### 🚀 Getting Started

1. Run the client app:

```bash
npm run dev
```

2. Open in browser:

```bash
http://localhost:3000/login
```

### 🔐 Features

- Authentication (`login` / `signup`)
- `Google OAuth` entry point
- Persistent session (`localStorage`)
- Protected routes (`dashboard`, `profile`)
- User profile view (fetched from `Core Microservice`)
- Global navigation (`navbar`)
- Form validation and error handling
- Reusable `UI` components

### 🔁 Application Flow

- User enters `/login` or `/signup`
- Credentials are sent to `Auth Microservice`
- Access token is stored in `localStorage`
- User is redirected to `/dashboard`
- Protected routes require authentication
- Profile page fetches user data from `Core Microservice`
- Logout clears session and redirects to `login`

### 📁 Project Structure

```bash
apps/client_app/src/
├── app/
│   ├── login/
│   │   └── page.tsx          # Login page
│   ├── signup/
│   │   └── page.tsx          # Signup page
│   ├── dashboard/
│   │   └── page.tsx          # Protected dashboard
│   ├── profile/
│   │   └── page.tsx          # Profile page (data from backend)
│   ├── api/
│   │   └── hello/
│   │       └── route.ts      # Example API route
│   ├── layout.tsx            # Root layout + AuthProvider + Navbar
│   ├── page.tsx              # Redirect based on auth state
│   └── global.css            # Global styles
│
├── components/
│   ├── ui/                   # Reusable UI components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── form-error.tsx
│   │   └── loading-spinner.tsx
│   │
│   ├── forms/                # Form components
│   │   ├── login-form.tsx
│   │   ├── signup-form.tsx
│   │   └── profile-form.tsx  # (optional / future use)
│   │
│   └── layout/
│       ├── navbar.tsx        # Navigation bar
│       └── protected-route.tsx # Route guard
│
├── context/
│   └── auth-context.tsx      # Auth state management
│
├── hooks/
│   └── use-auth.ts           # Auth hook
│
├── lib/
│   ├── api-client.ts         # Generic API handler
│   ├── auth-api.ts           # Auth endpoints
│   ├── profile-api.ts        # User/profile endpoints
│   └── utils.ts
│
├── types/
│   ├── auth.ts               # Auth types
│   └── user.ts               # User/profile types
│
└── middleware.ts             # (optional / future use)
```

### 🔗 API Integration

#### 🗝️ Auth Microservice

```bash
http://localhost:3002/internal/auth
```

Used for:

- login
- register
- `Google OAuth`
- get current user (`/me`)

#### 🔥 Core Microservice

```bash
http://localhost:3001
```

Used for:

- fetching user data (`/users/:id`)

### 🧠 Key Concepts

#### 🗝️ Auth Context

Global authentication state:

- `user`
- `accessToken`
- `login` / `signup` / `logout`

#### 🔐 Protected Routes

- Pages wrapped with `ProtectedRoute`:
  - `/dashboard`
  - `/profile`

Redirects unauthenticated users to `/login`.

#### 🎯 API Client

Reusable `api-client.ts`:

- handles headers
- attaches token
- throws typed errors

#### 🧪 Example Routes

- `/login` → login form
- `/signup` → registration form
- `/dashboard` → protected page (after login)
- `/profile` → user data from backend

## PR #8: Feed and Posts UI

### 🏷️ Client App Structure

```bash
app/
└── feed/
    └── page.tsx

components/
└── posts/
    ├── PostCard.tsx
    ├── PostList.tsx
    ├── PostActions.tsx
    ├── PostMediaGallery.tsx
    └── CreatePostForm.tsx

lib/
└── posts-api.ts

types/
├── post.ts
└── asset.ts
```

### ✨ Features

- Archive feed displaying entries from user and followed profiles
- Archive entry creation with support for image/video uploads
- Post editing and deletion
- Post interactions (like)
- Media rendering (images and videos)
- Search functionality (by post content)
- Sorting (newest / oldest)
- Filtering (all posts / only my posts)

## PR #9: User Profiles and Social Features

### 🏷️ Client App Structure

```bash
app/
├── dashboard/
│   └── page.tsx
├── profile/
│   ├── page.tsx
│   ├── edit/
│   │   └── page.tsx
│   ├── follow/
│   │   └── page.tsx
│   ├── followers/
│   │   └── page.tsx
│   ├── following/
│   │   └── page.tsx
│   ├── requests/
│   │   └── page.tsx
│   └── [profileId]/
│       └── page.tsx
├── notifications/
│   └── page.tsx
└── auth/
    └── google/
        └── callback/
            └── page.tsx

components/
├── profile/
│   ├── ProfileHeader.tsx
│   ├── FollowButton.tsx
├── comments/
│   └── CommentsSection.tsx
└── notifications/
    └── NotificationList.tsx

lib/
├── profile-api.ts
├── follows-api.ts
└── notifications-api.ts
```

### 🌐 Available Routes

```bash
/dashboard
/feed
/profile

/profile/edit
/profile/{profileId}

/profile/follow
/profile/followers
/profile/following
/profile/requests

/notifications
```

### ✨ Features

- User profile pages with posts and profile information
- `Follow` / `unfollow` system
- `Followers` / `following` lists
- `Follow requests` for `private` profiles
- Profile editing (`bio`, `avatar`, `visibility`)
- `Private profile` access control
- Nested `comments` system (`replies`)
- Mentions support (`@username`)
- `Comment` editing, deletion and likes
- `Notification center` (`mentions`, `follow requests`, `interactions`)
- `Dashboard` with quick navigation to key features

### 🔐 Google OAuth Flow

```bash
User clicks "Continue with Google"
        ↓
GET /auth/google
        ↓
Redirect to Google OAuth
        ↓
GET /auth/google/callback (backend)
        ↓
Backend generates tokens
        ↓
Redirect to frontend:
/auth/google/callback?accessToken=...&refreshTokenId=...
        ↓
Frontend saves tokens (localStorage)
        ↓
User is authenticated → redirect to /dashboard
```

### 🧪 Key Behaviors

- `Public profiles` → posts visible for everyone
- `Private profiles` → posts visible only after follow request is accepted
- Mentions trigger notifications
- Notifications redirect to related `post/comment`
- `Follow requests` can be `accepted`/`rejected`
- `Uploaded assets` (`images`, `videos`, `files`) are rendered or downloadable

## PR #10: Chat and Real-time UI

### 🏷️ Client App Structure

```bash
apps/client_app/src/
├── app/
│   └── chats/
│       └── page.tsx
│
├── components/
│   └── chats/
│       ├── ChatLayout.tsx
│       ├── ChatList.tsx
│       ├── ChatWindow.tsx
│       ├── MessageList.tsx
│       ├── MessageItem.tsx
│       ├── MessageComposer.tsx
│       ├── ChatParticipants.tsx
│       └── CreateGroupChatForm.tsx
│
├── lib/
│   ├── chats-api.ts
│   └── chat-socket.ts
│
├── interfaces/
│   ├── chat-list-props.ts
│   ├── chat-window-props.ts
│   ├── create-chat-form-props.ts
│   ├── message-composer-props.ts
│   ├── message-item-props.ts
│   └── message-list-props.ts
│
└── types/
    ├── chat.ts
    └── message.ts
```

### 🌐 Available Routes

```bash
/chats
```

#### Example:

```bash
http://localhost:3000/chats
```

### ✨ Features

- `Real-time` chat interface using `Socket.IO`
- `Real-time` message delivery
- `Real-time` message editing and deletion
- Typing indicators
- Group chat creation
- Chat participant management
- File attachments support
- Image preview inside chat messages
- Downloadable file attachments
- Automatic chat updates without page refresh
- Chat list synchronization between participants

### 🔌 Socket.IO Integration

**Namespace:**

```bash
/chat
```

**Socket connection:**

```bash
io(`${CORE_API}/chat`, {
  auth: {
    token,
  },
});
```

### 📤 Client Events

**Events emitted from frontend:**

```bash
chat:join
chat:leave

typing:start
typing:stop

message:send
message:edit
message:delete

chat:create
```

### 📥 Server Events

**Events received from backend:**

```bash
chat:joined
chat:left

typing:started
typing:stopped

message:created
message:updated
message:deleted

chat:created

notification:new
```

### 🧠 Key Behaviors

- Users automatically join chat rooms after opening a chat
- Messages appear instantly for all connected participants
- Typing indicators are displayed in real time
- Edited messages update without page refresh
- Deleted messages are synchronized for all users
- Newly created chats appear instantly for participants
- File attachments support image preview and downloads
- Uploaded files preserve original filenames
- Chat state is synchronized across browser sessions

### 🧪 Example Flow

```bash
User opens /chats
        ↓
Frontend connects to Socket.IO namespace (/chat)
        ↓
Socket authenticates using access token
        ↓
User joins selected chat room
        ↓
User sends message
        ↓
Backend emits message:created
        ↓
All participants receive message in real time
```

## PR #11: Testing and Quality Assurance

### 🧪 Test Commands

```bash
npm run test -- posts.service.spec.ts
npm run test -- posts.controller.spec.ts
npm run test -- PostCard.spec.tsx

npm run test
npm run e2e

npm run test -- --coverage
```

### 📊 Coverage Results

```bash
PASS  apps/client_app/src/components/posts/PostCard.spec.tsx
PASS  apps/core_microservice/src/posts/posts.service.spec.ts
PASS  apps/core_microservice/src/posts/posts.controller.spec.ts

Test Suites: 3 passed, 3 total
Tests:       16 passed, 16 total
```

### ⚡ Performance Optimizations

- Redis caching for feed endpoint
- Redis caching for search endpoint
- Feed pagination support
- Search pagination support
- Feed cache invalidation after mutations
- Prisma query optimization using select/include
- Optimized feed loading for followed profiles
- File upload validation and limits
- Request performance improvements
- Reduced database load using Redis cache

### 🧠 Redis Cache Strategy

#### Cached endpoints:

```bash
GET /posts/feed
GET /posts/search
```

#### Cache invalidation triggers:

```bash
POST   /posts
PATCH  /posts/:id
DELETE /posts/:id

POST   /posts/:id/like
DELETE /posts/:id/like

POST   /posts/:id/archive
POST   /posts/:id/unarchive
```

### 🗄️ Redis Cache Testing

#### Open Redis CLI

```bash
docker ps

docker exec -it <redis_container_name> redis-cli
```

#### Example

```bash
docker exec -it intern_project-redis-1 redis-cli
```

### 🔍 Cache Inspection

#### List cache keys

```bash
KEYS posts:*
```

#### Example keys

```bash
posts:feed:<profileId>:1:10
posts:search:<profileId>:test:1:10
```

#### Read cached value

```bash
GET posts:feed:<profileId>:1:10
```

#### Check TTL

```bash
TTL posts:feed:<profileId>:1:10
```

### 🚀 Performance Testing

#### Feed endpoint benchmark

```bash
npx autocannon http://localhost:3001/posts/feed
```

### 🧪 E2E Testing

#### Implemented Playwright flow:

```bash
User opens /feed
        ↓
Application checks authentication token
        ↓
Unauthenticated user sees warning message
        ↓
Authenticated user loads feed
        ↓
Posts render successfully
```

### 🧩 Tested Components & Services

```bash
PostsService
PostsController
PostCard
Feed page E2E flow
```

### ✨ Key Behaviors

- Cached feed responses reduce database queries
- Cached search responses improve response time
- Cache automatically invalidates after post mutations
- Feed supports pagination
- Search supports pagination
- File uploads validate MIME type and file size
- Unit tests cover backend and frontend logic
- E2E tests verify main application flow
- Coverage reporting is enabled

## PR #12: Documentation and Deployment

### 📚 Documentation Summary

This PR finalizes project documentation, deployment setup, environment management, and final cleanup.

The documentation includes:

- Project architecture overview
- Microservices description
- Docker and docker-compose setup
- Environment variables usage
- Swagger API documentation links
- Testing commands
- Redis caching documentation
- Monitoring and logging notes
- Deployment instructions
- Final project verification commands

### 🏗️ Architecture Overview

```bash
delusse.me/
├── apps/
│   ├── auth_microservice
│   ├── core_microservice
│   ├── notifications_consumer_microservice
│   └── client_app
│
├── packages/
│   └── db
│       └── prisma
│
├── libs/
│   └── shared/
│       └── dto
│
├── docker-compose.yml
├── .env.example
└── README.md
```

### 🚀 Running Project with Docker

```bash
docker compose up --build
```

### 🌐 Application URLs

```bash
Client App:                  http://localhost:3000
Core Microservice Swagger:   http://localhost:3001/swagger
Auth Microservice Swagger:   http://localhost:3002/swagger
Notifications Service:       http://localhost:3003
PostgreSQL:                  localhost:5432
Redis:                       localhost:6379
```

### 🔐 Environment Management

Environment variables are managed using `.env` files.

**Example file:**

```bash
.env.example
```

Required environment variables include:

```bash
DATABASE_URL=
REDIS_URL=
JWT_SECRET=
ACCESS_TOKEN_EXPIRES_IN=
REFRESH_TOKEN_EXPIRES_IN=
AUTH_SERVICE_URL=
NEXT_PUBLIC_AUTH_API_URL=
NEXT_PUBLIC_CORE_API_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=
```

### 📖 API Documentation

Swagger documentation is available for backend services.

```bash
Core Microservice:
http://localhost:3001/swagger

Auth Microservice:
http://localhost:3002/swagger
```

Swagger includes:

- Authentication endpoints
- User/profile endpoints
- Posts endpoints
- Comments endpoints
- Follows endpoints
- Notifications endpoints
- Chats endpoints
- Messages endpoints
- Assets upload endpoints

### 🧪 Final Verification Commands

```bash
npm run test
npm run e2e
npm run test -- --coverage
npm run lint
docker compose up --build
```

### 📊 Monitoring and Logging

Implemented monitoring/logging includes:

- Request duration logging
- HTTP method and status logging
- Redis connection logging
- Global error handling
- Swagger-based API validation
- Performance documentation
- Redis cache inspection commands

### 🐳 Deployment Notes

The project is deployment-ready using Docker.

Deployment flow:

```bash
Clone repository
        ↓
Create .env file based on .env.example
        ↓
Run docker compose up --build
        ↓
Prisma migrations are applied
        ↓
Microservices start
        ↓
Client app becomes available
        ↓
Swagger can be used to verify APIs
```

### ✅ Final Project Status

- API documentation completed
- Docker setup completed
- Environment variables documented
- Redis configured
- PostgreSQL configured
- Swagger enabled
- Tests configured
- E2E tests configured
- Monitoring/logging added
- README updated
- Project ready for final review

## PR #13: Final UX, Realtime Improvements and Application Polish

### ✨ Final Improvements Summary

This PR focuses on final application polish, UX improvements, responsiveness fixes, branding updates, and realtime chat/notification enhancements.

Implemented improvements include:

- Added application favicon and branding assets
- Added homepage hero logo integration
- Added navbar logo integration
- Improved responsive layouts and overflow handling
- Fixed unnecessary page scroll behavior
- Improved chats page responsiveness
- Fixed chat creation state handling
- Improved Socket.IO realtime behavior
- Added realtime notification updates without page refresh
- Final UI/UX cleanup and consistency updates

### 🎨 Branding Updates

Added visual identity improvements:

- Browser tab favicon
- Homepage archive logo
- Navbar logo
- Consistent archive theme styling
- Improved visual hierarchy

Application branding assets:

```bash
apps/client_app/public/
├── favicon.ico
├── icon.png
└── delusse_me_navbar_logo.png
```

### 📱 Responsive Improvements

Responsiveness fixes included:

- Removed unwanted horizontal scroll
- Improved page overflow behavior
- Fixed navbar wrapping
- Improved chat page layout sizing
- Dynamic scroll behavior only when content exceeds viewport
- Better mobile and smaller-screen support

### 💬 Chat Improvements

Realtime chat behavior improvements:

- Fixed chat creation button state
- Prevented permanent "Creating..." state
- Improved socket connection lifecycle
- Fixed realtime chat updates
- Fixed chat list refresh behavior

### 🔔 Realtime Notifications

Notifications were upgraded to realtime behavior.

Implemented:

- Socket event listeners for notifications
- Dynamic navbar updates
- Immediate notification badge refresh
- No page refresh required

Realtime flow:

```bash
User sends message
        ↓
Message created
        ↓
Notification created
        ↓
Socket emits notification:new
        ↓
Navbar updates unread count
        ↓
Notification visible instantly
```

### 🧪 Final Verification

Completed verification:

```bash
npm run test
docker compose up --build
```

Test results:

```bash
Test Suites: 3 passed, 3 total
Tests:       17 passed, 17 total
```

Manual testing completed:

- Authentication
- Google login
- Posts creation
- Assets upload
- Comments
- Mentions
- Following system
- Notifications
- Realtime chats
- Group chats
- Profile editing
- Responsiveness
- UI verification

### ✅ Project Completion Status

- Final UX improvements completed
- Realtime notifications completed
- Branding completed
- Responsive design completed
- Chat improvements completed
- Final testing completed
- Manual verification completed
- Project fully completed
