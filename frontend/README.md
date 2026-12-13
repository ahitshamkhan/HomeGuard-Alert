# HomeGuard Alert - Web Dashboard (Next.js)

Polls the FastAPI backend every 2 seconds, shows alerts, raises a red
**INTRUSION DETECTED** banner with an alarm sound and vibration, and lets the
user acknowledge alerts.

## Run

The backend must be running first (see `../backend/README.md`).

```powershell
cd frontend
copy .env.example .env.local   # only the first time (sets NEXT_PUBLIC_API_URL)
npm install
npm run dev
```

Open http://localhost:3000 and press **Tap to enable alarm sound** once
(browsers block sound until the user taps the page).

## Open on a phone (same Wi-Fi)

1. Find the PC's IP address with `ipconfig` (for example `192.168.1.5`).
2. Run the production build, which accepts connections from other devices:
   ```powershell
   npm run build
   npm start
   ```
3. On the phone open `http://192.168.1.5:3000`. The page automatically calls the
   backend on the same PC (`http://192.168.1.5:5000`).
4. If the phone cannot connect, allow Node.js and Python through the Windows Firewall.

## Files

- `src/app/page.tsx` - the dashboard page (polling, banner, alarm sound, buttons)
- `src/components/AlertCard.tsx` - one alert card
- `.env.example` - template for `.env.local`
