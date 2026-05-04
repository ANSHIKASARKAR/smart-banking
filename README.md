# NexaBank — Smart Banking System

A financial-grade microservices banking system built with **Spring Boot** (backend) and **React** (frontend), featuring ACID transactions, idempotency, optimistic/pessimistic locking, and rule-based fraud detection.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                    │
│              (Redux + React Router)                 │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP / REST
       ┌───────────────┼───────────────┐
       ▼               ▼               ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────────┐
│ User Service│ │Acct Service │ │  Txn Service    │
│  port 8081  │ │  port 8082  │ │   port 8083     │
└──────┬──────┘ └──────┬──────┘ └────────┬────────┘
       │               │                 │
       └───────────────┴─────────────────┘
                       │
              ┌────────┴────────┐
              ▼                 ▼
        PostgreSQL            Redis
         port 5432           port 6379
```

---

## Tech Stack

| Layer       | Technology                              |
|-------------|-----------------------------------------|
| Backend     | Java 17, Spring Boot 3.2, Spring Security|
| Auth        | JWT (jjwt 0.11.5)                       |
| Database    | PostgreSQL 15                           |
| Cache       | Redis 7 (idempotency keys)              |
| ORM         | Spring Data JPA / Hibernate             |
| HTTP Client | WebFlux WebClient (inter-service calls) |
| Frontend    | React 18, Redux Toolkit, React Router 6 |
| Charts      | Recharts                                |
| Container   | Docker + Docker Compose                 |

---

## Prerequisites

Make sure you have all of these installed before starting:

- **Java 17+** — `java -version`
- **Maven 3.8+** — `mvn -version`
- **Node.js 18+** — `node -version`
- **Docker Desktop** — `docker -version`

---

## Quick Start

### Step 1 — Clone and enter the project

```bash
git clone <your-repo-url>
cd smart-banking
```

### Step 2 — Start PostgreSQL and Redis

```bash
docker-compose up postgres redis -d
```

Verify they are running:
```bash
docker ps
```

### Step 3 — Start the backend services

Open **three separate terminals**:

```bash
# Terminal 1 — User Service (port 8081)
cd backend/user-service
mvn spring-boot:run
```

```bash
# Terminal 2 — Account Service (port 8082)
cd backend/account-service
mvn spring-boot:run
```

```bash
# Terminal 3 — Transaction Service (port 8083)
cd backend/transaction-service
mvn spring-boot:run
```

Wait until you see `Started ... in X seconds` in each terminal before proceeding.

### Step 4 — Start the frontend

```bash
cd frontend
npm install
npm start
```

### Step 5 — Open the app

```
http://localhost:3000
```

Register a new account and start banking.

---

## API Reference

### User Service — `http://localhost:8081`

| Method | Endpoint               | Auth | Description          |
|--------|------------------------|------|----------------------|
| POST   | `/api/users/register`  | No   | Register new user    |
| POST   | `/api/users/login`     | No   | Login, returns JWT   |
| GET    | `/api/users/profile`   | Yes  | Get current user     |

**Register request body:**
```json
{
  "firstName": "John",
  "lastName":  "Doe",
  "email":     "john@example.com",
  "password":  "password123",
  "phone":     "+91 99999 00000"
}
```

**Login response:**
```json
{
  "token": "<JWT>",
  "user": { "id": 1, "email": "john@example.com", "firstName": "John", ... }
}
```

---

### Account Service — `http://localhost:8082`

All endpoints require `Authorization: Bearer <JWT>` header.

| Method | Endpoint                           | Description              |
|--------|------------------------------------|--------------------------|
| GET    | `/api/accounts`                    | List user accounts       |
| POST   | `/api/accounts`                    | Create new account       |
| GET    | `/api/accounts/{id}`               | Get single account       |
| POST   | `/api/accounts/{id}/deposit`       | Deposit funds            |
| POST   | `/api/accounts/{id}/withdraw`      | Withdraw funds           |
| POST   | `/api/accounts/{id}/transfer-debit`  | Internal — debit only  |
| POST   | `/api/accounts/{id}/transfer-credit` | Internal — credit only |

**Create account body:**
```json
{ "accountType": "SAVINGS", "currency": "INR" }
```

**Deposit / Withdraw body:**
```json
{
  "amount": 5000.00,
  "description": "Initial deposit",
  "idempotencyKey": "unique-key-12345"
}
```

---

### Transaction Service — `http://localhost:8083`

All endpoints require `Authorization: Bearer <JWT>` header.

| Method | Endpoint                              | Description                   |
|--------|---------------------------------------|-------------------------------|
| POST   | `/api/transactions/transfer`          | Transfer between accounts     |
| GET    | `/api/transactions`                   | All transactions (paginated)  |
| GET    | `/api/transactions/account/{id}`      | Account transactions (paged)  |

**Transfer body:**
```json
{
  "sourceAccountId":      1,
  "destinationAccountId": 2,
  "amount":               1000.00,
  "description":          "Rent payment",
  "idempotencyKey":       "client-generated-uuid"
}
```

---

## Key Engineering Features

### Idempotency
Every deposit, withdrawal, and transfer accepts an `idempotencyKey`. If the same key is submitted twice (e.g., on network retry), the second request returns the original result without re-executing. Keys are stored in Redis with a 24-hour TTL.

### Pessimistic Locking
Deposit and withdraw operations acquire a `PESSIMISTIC_WRITE` lock on the account row via `SELECT ... FOR UPDATE`. This prevents two concurrent requests from reading the same balance and both succeeding when only one should.

### Optimistic Locking
The `Account` entity carries a `@Version` field. If two threads read the same version and both try to commit an update, the second one receives an `OptimisticLockException` and can be retried — suitable for low-contention paths.

### ACID Transactions
All transfer operations are wrapped in `@Transactional`. If the debit to account-service succeeds but the credit call fails, the entire operation is marked FAILED and the DB is not left in a partial state.

### Fraud Detection (Rule-Based)
The transaction service applies two rules before completing a transfer:
- **Rapid transfers** — more than 5 transfers from the same account within 10 minutes triggers a FLAGGED status.
- **Large amount** — any single transfer above ₹1,00,000 is automatically flagged for review.

Flagged transactions are still recorded but marked with a `flagReason` for auditing.

---

## Database Schema

Tables are auto-created by Hibernate (`ddl-auto: update`) on first startup.

```
users          — id, email, password, firstName, lastName, phone, role, active, createdAt
accounts       — id, accountNumber, userId, accountType, balance, currency, status, version, createdAt
transactions   — id, referenceNumber, sourceAccountId, destinationAccountId, type, amount,
                 currency, status, description, idempotencyKey, flagged, flagReason, createdAt
```

---

## Project Structure

```
smart-banking/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── user-service/          Spring Boot — port 8081
│   ├── account-service/       Spring Boot — port 8082
│   └── transaction-service/   Spring Boot — port 8083
└── frontend/                  React — port 3000
```

---

## Common Issues

**Port already in use**
```bash
# Find and kill the process on a port
lsof -ti:8081 | xargs kill -9
```

**Postgres connection refused**
```bash
# Make sure Docker containers are running
docker-compose up postgres redis -d
docker ps
```

**Maven build fails**
```bash
# Clean and rebuild
mvn clean install -DskipTests
```

**Frontend can't reach backend**

Check that `"proxy": "http://localhost:8081"` is set in `frontend/package.json`. For account-service and transaction-service calls, set environment variables:
```bash
REACT_APP_ACCOUNT_SERVICE_URL=http://localhost:8082
REACT_APP_TX_SERVICE_URL=http://localhost:8083
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/bankingdb` | Postgres URL |
| `SPRING_DATASOURCE_USERNAME` | `banking` | DB username |
| `SPRING_DATASOURCE_PASSWORD` | `banking123` | DB password |
| `JWT_SECRET` | set in application.yml | Must be 32+ chars |
| `JWT_EXPIRATION` | `86400000` | Token TTL in ms (24h) |
| `REDIS_HOST` | `localhost` | Redis host |
| `REACT_APP_API_URL` | `http://localhost:8081` | Frontend API base URL |

---

## License

MIT — free to use for learning, portfolio, and interviews.