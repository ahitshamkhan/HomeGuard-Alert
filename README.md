# HomeGuard Alert

**Smart Home Intrusion Detection and Real-Time Mobile Alert System**

- **Course:** CEN-223 Computer Communication Networks
- **Team:** Ahtisham Khan, Ali Huzaifa

## Description

A smart home is built in Cisco Packet Tracer. An SBC (Single Board Computer) running Python is connected to a motion detector, siren, camera and ARM button. When the system is **armed** and motion is detected, the SBC turns on the siren and camera and sends an HTTP POST (JSON) to a FastAPI server. A Next.js web dashboard (and later an Expo mobile app) polls the server, shows a red alarm banner, plays a sound and lets the user acknowledge the alert.

### System flow

```
Motion -> SBC (Python) -> HTTP POST /alert -> FastAPI server -> Dashboard / Mobile alert -> Acknowledge
```

## Network design

| Network | Subnet | Gateway | Hosts |
|---|---|---|---|
| VLAN 10 - IoT | 192.168.10.0/27 | 192.168.10.1 | SBC 192.168.10.10 |
| Monitoring LAN | 192.168.10.32/27 | 192.168.10.33 | Server 192.168.10.34, Monitor-PC 192.168.10.35 |
| VLAN 20 - Users | 192.168.10.64/27 | 192.168.10.65 | Test-PC 192.168.10.66, User-PC2 192.168.10.67 |
| WAN (serial) | 10.0.0.0/30 | - | R-Home 10.0.0.1, R-Monitor 10.0.0.2 |

## Technologies

- **Cisco Packet Tracer 9**: 1841 routers, 2960 switches, VLANs, VTP server/client (domain `SmartHome`), 802.1Q trunks, router-on-a-stick, serial WAN, OSPF area 0
- **SBC Python** script (motion detection, siren, camera, HTTP POST)
- **FastAPI** backend (Python)
- **Next.js** web dashboard (TypeScript + Tailwind CSS)
- **React Native Expo** mobile app (in progress)

## Repository structure

```
backend/        FastAPI server
frontend/       Next.js dashboard
packet-tracer/  HomeGuard_Alert.pkt + SBC script
docs/           implementation guide, report, slides
screenshots/    test screenshots
mobile/         Expo app (in progress)
```

## How to run

**Terminal 1 - backend**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

**Terminal 2 - frontend**

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

- Dashboard: http://localhost:3000 (press **Tap to enable alarm sound** once)
- API docs (Swagger): http://127.0.0.1:5000/docs
- Send a test event: `cd backend` then `python send_test_event.py`, or press **Send labeled TEST event** on the dashboard
- Packet Tracer steps: see [packet-tracer/README.md](packet-tracer/README.md)

## API

| Method | Path | Description |
|---|---|---|
| POST | `/alert` | Receive an alert from the SBC. Body: `event_id` (required), `source`, `zone`, `type`, `sbc_time`, `test`. Returns 201 |
| GET | `/api/alerts` | List alerts, newest first (max 50) |
| POST | `/api/ack/{id}` | Acknowledge an alert (404 if not found) |
| POST | `/api/test` | Create a labeled TEST alert (TEST-001, TEST-002, ...). Returns 201 |
| GET | `/health` | Server status and time |
| GET | `/` | Welcome message |

## Test results

| Test | Screenshot |
|---|---|
| `show vlan brief` | _screenshots/show_vlan_brief.png_ |
| `show vtp status` | _screenshots/show_vtp_status.png_ |
| `show ip route` | _screenshots/show_ip_route.png_ |
| Pings between VLANs and across the WAN | _screenshots/pings.png_ |
| SBC alarm (siren + camera on) | _screenshots/sbc_alarm.png_ |
| Dashboard alert (INTRUSION DETECTED) | _screenshots/dashboard_alert.png_ |

## Future work

- Phone call / SMS alerts
- Push notifications
- Cloud hosting
- User login
- Database to store alerts
