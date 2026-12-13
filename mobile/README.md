# HomeGuard Alert - Mobile App

**Expo (React Native) app - in progress**

The mobile app will show the same alerts as the web dashboard, using the same FastAPI backend.

## Planned screens

1. **Alerts list** - polls `GET /api/alerts`, shows a red alarm for new intrusions, lets the user acknowledge them (`POST /api/ack/{id}`).
2. **Settings** - the user enters the server URL (for example `http://192.168.1.5:5000`, the PC's address on the same Wi-Fi).

Until the app is ready, open the Next.js dashboard in the phone's browser instead.
