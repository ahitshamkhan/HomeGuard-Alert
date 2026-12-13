// One alert record, exactly as returned by GET /api/alerts
export type Alert = {
  id: number;
  event_id: string;
  source: string;
  zone: string;
  event_type: string;
  received_at: string;
  sbc_time?: string | null;
  is_test: boolean;
  acknowledged: boolean;
  ack_at: string | null;
};

type Props = {
  alert: Alert;
  onAck: (id: number) => void; // called when "Acknowledge" is pressed
};

// Shows one alert as a card. Red border = real intrusion that is not acknowledged yet.
export default function AlertCard({ alert, onAck }: Props) {
  const isDanger = !alert.is_test && !alert.acknowledged;

  return (
    <div
      className={`rounded-xl border-2 p-4 ${
        isDanger ? "border-red-500 bg-red-950/40" : "border-slate-700 bg-slate-900"
      }`}
    >
      {/* Top line: event id + badges */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-lg font-bold">{alert.event_id}</span>
        <span className="rounded bg-slate-700 px-2 py-0.5 text-xs font-semibold">
          {alert.event_type}
        </span>
        {alert.is_test && (
          <span className="rounded bg-yellow-400 px-2 py-0.5 text-xs font-bold text-black">
            TEST
          </span>
        )}
        {alert.acknowledged ? (
          <span className="rounded bg-green-700 px-2 py-0.5 text-xs font-semibold">
            ACKNOWLEDGED
          </span>
        ) : (
          <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-semibold">
            NOT ACKNOWLEDGED
          </span>
        )}
      </div>

      {/* Details */}
      <div className="mt-2 grid grid-cols-1 gap-1 text-sm text-slate-300 sm:grid-cols-2">
        <p>Zone: <b className="text-slate-100">{alert.zone}</b></p>
        <p>Source: <b className="text-slate-100">{alert.source}</b></p>
        <p>Received: <b className="text-slate-100">{alert.received_at}</b></p>
        {alert.ack_at && (
          <p>Acknowledged at: <b className="text-slate-100">{alert.ack_at}</b></p>
        )}
      </div>

      {/* Acknowledge button (only while not acknowledged) */}
      {!alert.acknowledged && (
        <button
          onClick={() => onAck(alert.id)}
          className="mt-3 w-full rounded-lg bg-green-600 px-4 py-2 font-semibold hover:bg-green-500 sm:w-auto"
        >
          Acknowledge
        </button>
      )}
    </div>
  );
}
