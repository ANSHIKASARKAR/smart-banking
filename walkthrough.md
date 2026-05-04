# Running the Smart Banking Application

To get the application running, follow these steps to resolve the environment issues and start the services.

## 1. Fix JAVA_HOME

The current error is because `JAVA_HOME` points to `C:\Program Files\Java\jdk-21`, but the actual folder on your machine is `jdk-21.0.11`.

### Temporary Fix (Current Terminal)
Run this command in your PowerShell terminal:
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
```

### Permanent Fix (Windows)
1. Open **Start Menu** and search for **"Edit the system environment variables"**.
2. Click **Environment Variables**.
3. Under **System variables**, find `JAVA_HOME` and click **Edit**.
4. Change the value to: `C:\Program Files\Java\jdk-21.0.11`
5. Restart your terminal (VS Code) for changes to take effect.

---

## 2. Start Infrastructure (Postgres & Redis)

The application requires PostgreSQL and Redis. These are configured in `docker-compose.yml`.

1. **Start Docker Desktop** on your computer.
2. Run the following command in the root directory:
   ```powershell
   docker-compose up -d postgres redis
   ```

---

## 3. Run Backend Services

You need to start three services. Open a separate terminal for each:

### User Service (Port 8081)
```powershell
cd backend/user-service
mvn spring-boot:run
```

### Account Service (Port 8082)
```powershell
cd backend/account-service
mvn spring-boot:run
```

### Transaction Service (Port 8083)
```powershell
cd backend/transaction-service
mvn spring-boot:run
```

---

## 4. Run Frontend

1. Open a new terminal.
2. Navigate to the frontend directory:
   ```powershell
   cd frontend
   npm install
   npm start
   ```

The application will be available at `http://localhost:3000`.
