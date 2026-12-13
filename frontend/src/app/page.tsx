"use client";

import { useEffect, useRef, useState } from "react";
import AlertCard, { type Alert } from "../components/AlertCard";

const POLL_MS = 2000; // ask the server for alerts every 2 seconds

// Backend address from .env.local (NEXT_PUBLIC_API_URL).
// When the dashboard is opened from a phone (e.g. http://192.168.1.5:3000),
// "127.0.0.1" would point to the phone itself, so we replace it with the
// address of the PC that served this page.
function getApiUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000";
  const host = window.location.hostname;
  return url.replace("127.0.0.1", host).replace("localhost", host);
}

// Plays a 3-second two-tone siren using the Web Audio API (no sound file needed).
function playAlarm(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  gain.gain.value = 0.2; // volume
  const start = ctx.currentTime;
  for (let i = 0; i < 12; i++) {
    // switch between 880 Hz and 660 Hz every 0.25 s
    osc.frequency.setValueAtTime(i % 2 === 0 ? 880 : 660, start + i * 0.25);
  }
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + 3);
}

export default function Dashboard() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [online, setOnline] = useState<boolean | null>(null); // null = still checking
  const [soundOn, setSoundOn] = useState(false);

  const audioCtx = useRef<AudioContext | null>(null); // created after the user taps
  const seenIds = useRef<Set<number>>(new Set()); // alerts we have already handled

  // Ask the server for its status and the alert list.
  async function refresh() {
    const api = getApiUrl();
    try {
      const health = await fetch(`${api}/health`);
      setOnline(health.ok);

      const res = await fetch(`${api}/api/alerts`);
      const data: Alert[] = await res.json();

      // Find NEW real intrusions (not test, not acknowledged, not seen before)
      const fresh = data.filter(
        (a) => !seenIds.current.has(a.id) && !a.is_test && !a.acknowledged
      );
      data.forEach((a) => seenIds.current.add(a.id));

      if (fresh.length > 0) {
        if (audioCtx.current) playAlarm(audioCtx.current);
        if ("vibrate" in navigator) navigator.vibrate([500, 200, 500, 200, 500]);
      }
      setAlerts(data);
    } catch {
      setOnline(false); // server not reachable
    }
  }

  // Start polling when the page opens, stop when it closes.
  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const timer = setInterval(refresh, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  // Browsers block sound until the user taps something, so we create the
  // AudioContext inside this click handler.
  function enableSound() {
    audioCtx.current = new AudioContext();
    audioCtx.current.resume();
    setSoundOn(true);
  }

  async function acknowledge(id: number) {
    await fetch(`${getApiUrl()}/api/ack/${id}`, { method: "POST" });
    refresh();
  }

  async function sendTest() {
    await fetch(`${getApiUrl()}/api/test`, { method: "POST" });
    refresh();
  }

  // The banner stays up while any real intrusion is not acknowledged.
  const active = alerts.filter((a) => !a.is_test && !a.acknowledged);

  return (
    <main className="mx-auto max-w-3xl p-4">
      {/* Header + server status */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">🏠 HomeGuard Alert</h1>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            online === null ? "bg-slate-600" : online ? "bg-green-600" : "bg-red-700"
          }`}
        >
          Server: {online === null ? "checking..." : online ? "online" : "offline"}
        </span>
      </header>

      {/* Big red banner while there is an unacknowledged intrusion */}
      {active.length > 0 && (
        <div className="mb-4 animate-pulse rounded-xl bg-red-600 p-6 text-center shadow-lg">
          <p className="text-3xl font-extrabold">🚨 INTRUSION DETECTED</p>
          <p className="mt-2">
            {active.length} unacknowledged alert(s) - latest in <b>{active[0].zone}</b> at{" "}
            {active[0].received_at}
          </p>
        </div>
      )}

      {/* Buttons */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <button
          onClick={enableSound}
          disabled={soundOn}
          className="rounded-lg bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-500 disabled:bg-slate-700"
        >
          {soundOn ? "🔊 Alarm sound enabled" : "🔈 Tap to enable alarm sound"}
        </button>
        <button
          onClick={sendTest}
          className="rounded-lg bg-yellow-500 px-4 py-3 font-semibold text-black hover:bg-yellow-400"
        >
          Send labeled TEST event
        </button>
      </div>

      {/* Alert list (newest first) */}
      <h2 className="mb-2 text-lg font-semibold">Alerts ({alerts.length})</h2>
      {alerts.length === 0 ? (
        <p className="text-slate-400">No alerts yet. Waiting for the SBC...</p>
      ) : (
        <div className="flex flex-col gap-3">
          {alerts.map((a) => (
            <AlertCard key={a.id} alert={a} onAck={acknowledge} />
          ))}
        </div>
      )}
    </main>
  );
}
