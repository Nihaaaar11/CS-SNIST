// app/truck/page.js
"use client";

import { useEffect, useRef, useState } from "react";
import * as api from "../../lib/api";
import { farmers } from "../../lib/mockData";
import s from "./truck.module.css";

const CRATE_KG = 20;
const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;
const getFarmer = (id) => farmers.find((f) => f.id === id);

function cratesFor(stop) {
  return (stop.demand || [{ name: "Produce", oneTimeKg: stop.weightKg, weeklyKg: 0 }]).map((d) => {
    const kg = d.oneTimeKg + d.weeklyKg;
    return { key: `${stop.id}-${d.name}`, name: d.name, kg, crates: Math.ceil(kg / CRATE_KG) };
  });
}

function OtpModal({ stop, onClose, onSuccess }) {
  const farmer = getFarmer(stop.farmerId);
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);
  const [error, setError] = useState("");
  const [paid, setPaid] = useState(null);
  const refs = useRef([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  async function verify(otp) {
    setBusy(true);
    setError("");
    try {
      const res = await api.verifyPickupOtp(stop.id, otp);
      if (res.success) {
        setPaid(res.payout?.amount ?? stop.amount);
        onSuccess(stop.id);
      } else {
        setError(res.message || "Wrong OTP. Try again.");
        setShake(true);
        setDigits(["", "", "", ""]);
        refs.current[0]?.focus();
      }
    } catch {
      setError("Could not verify. No payment confirmed. Try again.");
      setDigits(["", "", "", ""]);
      refs.current[0]?.focus();
    }
    setBusy(false);
  }

  function fill(index, value) {
    if (busy) return;
    const chars = value.replace(/\D/g, "").slice(0, 4 - index).split("");
    const next = [...digits];
    if (!chars.length) next[index] = "";
    chars.forEach((c, i) => (next[index + i] = c));
    setDigits(next);
    if (chars.length) refs.current[Math.min(index + chars.length, 3)]?.focus();
    if (chars.length && next.every(Boolean)) verify(next.join(""));
  }

  return (
    <div className={s.overlay} onKeyDown={(e) => e.key === "Escape" && !busy && onClose()}>
      <div className={s.modal} role="dialog" aria-modal="true" aria-label="Pickup OTP">
        {paid === null ? (
          <>
            <h2>Enter pickup OTP</h2>
            <p>Ask {farmer.name} for the 4-digit code.</p>
            <div className={`${s.boxes} ${shake ? s.shake : ""}`} onAnimationEnd={() => setShake(false)}>
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => { refs.current[i] = el; }}
                  value={d}
                  readOnly={busy}
                  inputMode="numeric"
                  autoComplete="off"
                  aria-label={`Digit ${i + 1}`}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => fill(i, e.target.value)}
                  onPaste={(e) => { e.preventDefault(); fill(0, e.clipboardData.getData("text")); }}
                  onKeyDown={(e) => e.key === "Backspace" && !d && refs.current[i - 1]?.focus()}
                />
              ))}
            </div>
            <p role="status" className={error ? s.error : ""}>{busy ? "Verifying…" : error}</p>
            <button className={s.ghost} disabled={busy} onClick={onClose}>Cancel</button>
          </>
        ) : (
          <>
            <div className={s.success}>
              <svg className="checkmark" viewBox="0 0 52 52" width="72" height="72" aria-hidden="true">
                <path d="M12 27l10 10 19-21" />
              </svg>
            </div>
            <h2 role="status">OTP Verified! {rupees(paid)} payment released directly to {farmer.name}</h2>
            <button className={s.primary} autoFocus onClick={onClose}>Continue route</button>
          </>
        )}
      </div>
    </div>
  );
}

export default function TruckPage() {
  const [route, setRoute] = useState(null);
  const [online, setOnline] = useState(true);
  const [open, setOpen] = useState(null);
  const [loaded, setLoaded] = useState({});
  const [active, setActive] = useState(null);
  const [handedOver, setHandedOver] = useState(0);

  useEffect(() => {
    api.getTruckRoute().then(setRoute);
  }, []);

  const stops = route?.stops || [];
  const collected = stops.filter((x) => x.status !== "pending");
  const nextId = stops.find((x) => x.status === "pending")?.id;
  const totalKg = stops.reduce((n, x) => n + x.weightKg, 0);
  const farmCount = new Set(stops.map((x) => x.farmerId)).size;
  const readyCrates = collected.flatMap(cratesFor).reduce((n, c) => n + c.crates, 0) - handedOver;

  const markCollected = (id) =>
    setRoute((r) => ({ ...r, stops: r.stops.map((x) => (x.id === id ? { ...x, status: "collected" } : x)) }));

  return (
    <main className={s.page}>
      <header className={s.header}>
        <div className={s.row}>
          <div>
            <h1>{route?.id || "Loading route"}</h1>
            <p>{route?.driver}</p>
          </div>
          <div className={s.status}>
            {online && <span className="live-dot" />}
            <span>{online ? "Online" : "Offline"}</span>
            <button role="switch" aria-checked={online} aria-label="Shift active" className={s.switch} onClick={() => setOnline(!online)} />
          </div>
        </div>
        <div className={s.summary}>
          <b>{farmCount} Farms • {totalKg} kg Load</b>
          <span>{collected.length} of {stops.length} pickups done</span>
        </div>
        <progress className={s.progress} value={collected.length} max={stops.length || 1} />
      </header>

      {!online && <p className={s.notice}>You are offline. Go online to verify pickups.</p>}

      <ol className={s.timeline}>
        {!route && <li className={`skeleton ${s.skel}`} />}
        {stops.map((stop, i) => {
          const farmer = getFarmer(stop.farmerId);
          const items = cratesFor(stop);
          const done = stop.status !== "pending";
          const count = items.filter((c) => loaded[c.key]).length;
          const ready = count === items.length;
          const expanded = open === stop.id;

          return (
            <li key={stop.id} className={`${s.stop} ${done ? s.done : ""} ${stop.id === nextId ? s.next : ""}`} style={{ animationDelay: `${i * 0.08}s` }}>
              <span className={s.node}>{done ? "✓" : i + 1}</span>
              <article className={`card ${s.card}`}>
                <div className={s.row}>
                  <div>
                    <h2>{farmer.farm}</h2>
                    <small>{farmer.village}, {stop.distanceKm} km, ETA {stop.eta}</small>
                  </div>
                  <span key={stop.status} className={`${s.badge} ${done ? s.badgeDone : ""}`}>
                    {done ? "Collected" : stop.id === nextId ? "Next stop" : "Queued"}
                  </span>
                </div>
                <div className={s.row}>
                  <strong>{stop.weightKg} kg</strong>
                  <strong className={s.money}>{rupees(stop.amount)}</strong>
                </div>
                <small>{done ? "Released to farmer" : "Payout releases on OTP"}</small>

                <button className={s.ghost} aria-expanded={expanded} onClick={() => setOpen(expanded ? null : stop.id)}>
                  {expanded ? "▲ Hide" : "▼ Show"} crate checklist ({done ? items.length : count}/{items.length})
                </button>
                <div className={`${s.accordion} ${expanded ? s.open : ""}`}>
                  <div>
                    {items.map((c) => (
                      <label key={c.key} className={s.check}>
                        <input type="checkbox" checked={done || !!loaded[c.key]} disabled={done} onChange={() => setLoaded((l) => ({ ...l, [c.key]: !l[c.key] }))} />
                        <span>{c.name}</span>
                        <b>{c.kg} kg, {c.crates} {c.crates === 1 ? "crate" : "crates"}</b>
                      </label>
                    ))}
                    {!done && !ready && (
                      <button className={s.ghost} onClick={() => setLoaded((l) => ({ ...l, ...Object.fromEntries(items.map((c) => [c.key, true])) }))}>
                        Mark all loaded
                      </button>
                    )}
                  </div>
                </div>

                {!done && (
                  <button className={s.primary} disabled={!online} onClick={() => (ready ? setActive(stop) : setOpen(stop.id))}>
                    {ready ? "I've Reached Farm / Enter OTP" : "Load crates to enter OTP"}
                  </button>
                )}
              </article>
            </li>
          );
        })}
      </ol>

      {collected.length > 0 && (
        <section className={`card ${s.handover}`}>
          <h2>🛵 Handover to gig worker</h2>
          <strong key={readyCrates}>{readyCrates} crates</strong>
          <p>{readyCrates ? "Ready for direct last-mile handoff. No godown storage." : "All collected crates are handed over."}</p>
          {readyCrates > 0 && (
            <button className={s.primary} onClick={() => setHandedOver((n) => n + readyCrates)}>Confirm handover</button>
          )}
        </section>
      )}

      {active && <OtpModal stop={active} onClose={() => setActive(null)} onSuccess={markCollected} />}
    </main>
  );
}
