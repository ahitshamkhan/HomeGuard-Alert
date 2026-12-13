# HomeGuard Alert - Backend (FastAPI)

## Run (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

- API docs (Swagger): http://127.0.0.1:5000/docs
- Health check: http://127.0.0.1:5000/health
- `--host 0.0.0.0` lets a phone on the same Wi-Fi reach the server (allow Python through the Windows Firewall if asked).

## Send a test alert

In a second terminal:

```powershell
cd backend
python send_test_event.py
```

## Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/alert` | Receive an alert from the SBC (returns 201) |
| GET | `/api/alerts` | List alerts, newest first (max 50) |
| POST | `/api/ack/{id}` | Acknowledge an alert (404 if not found) |
| POST | `/api/test` | Create a labeled TEST alert (returns 201) |
| GET | `/health` | Server status and time |
| GET | `/` | Welcome message |

Alerts are stored in memory, so they are cleared when the server restarts.
