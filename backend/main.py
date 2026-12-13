"""
HomeGuard Alert - FastAPI backend.

The SBC in Cisco Packet Tracer sends an HTTP POST to /alert when motion is
detected while the system is ARMED. The Next.js dashboard (and later the
mobile app) polls /api/alerts and can acknowledge alerts.

Run:  uvicorn main:app --host 0.0.0.0 --port 5000 --reload
Docs: http://127.0.0.1:5000/docs
"""

from datetime import datetime
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="HomeGuard Alert API")

# Allow the dashboard / mobile app (any origin) to call this API from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# All alerts are kept in memory (they are lost when the server restarts).
alerts = []      # list of dicts, oldest first
next_id = 1      # id for the next record
test_count = 0   # counter for TEST-001, TEST-002, ...


def now() -> str:
    """Current time as 'YYYY-MM-DD HH:MM:SS'."""
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


class AlertIn(BaseModel):
    """JSON body sent by the SBC to POST /alert."""
    event_id: str                    # required
    source: str = "SBC-Home"
    zone: str = "Home"
    type: str = "MOTION"
    sbc_time: Optional[str] = None
    test: Optional[str] = None       # "1" means this is a test event


def save_alert(event_id, source, zone, event_type, is_test, sbc_time=None):
    """Create a record, add it to the list and return it."""
    global next_id
    record = {
        "id": next_id,
        "event_id": event_id,
        "source": source,
        "zone": zone,
        "event_type": event_type,
        "received_at": now(),
        "sbc_time": sbc_time,
        "is_test": is_test,
        "acknowledged": False,
        "ack_at": None,
    }
    alerts.append(record)
    next_id += 1
    print(f"[ALERT] #{record['id']} {event_type} from {source} ({zone})")
    return record


@app.get("/")
def root():
    return {"ok": True, "message": "HomeGuard Alert API - see /docs"}


@app.get("/health")
def health():
    return {"ok": True, "time": now()}


@app.post("/alert", status_code=201)
def receive_alert(alert: AlertIn):
    """Called by the SBC when motion is detected."""
    record = save_alert(
        alert.event_id, alert.source, alert.zone, alert.type,
        is_test=(alert.test == "1"), sbc_time=alert.sbc_time,
    )
    return {"ok": True, "record": record["id"], "event_id": record["event_id"]}


@app.get("/api/alerts")
def list_alerts():
    """Newest first, at most 50 records."""
    return list(reversed(alerts))[:50]


@app.post("/api/ack/{alert_id}")
def acknowledge(alert_id: int):
    """Mark one alert as acknowledged."""
    for record in alerts:
        if record["id"] == alert_id:
            record["acknowledged"] = True
            record["ack_at"] = now()
            return {"ok": True, "record": record}
    raise HTTPException(status_code=404, detail="Alert not found")


@app.post("/api/test", status_code=201)
def create_test_alert():
    """Create a labeled TEST alert (used by the dashboard button)."""
    global test_count
    test_count += 1
    record = save_alert(f"TEST-{test_count:03d}", "dashboard", "Home", "TEST", is_test=True)
    return {"ok": True, "record": record["id"], "event_id": record["event_id"]}
