// app/delivery/page.js
"use client";

import { useEffect, useState } from "react";
import * as api from "../../lib/api";
import { products } from "../../lib/mockData";
import s from "./delivery.module.css";

const DEMO = !process.env.NEXT_PUBLIC_API_URL;
const TRUCK = "TS-09-TR-4421";
const FLOW = ["assigned", "picked_up", "out_for_delivery", "delivered"];
const ACTIONS = ["Picked Up from Truck", "Out for Delivery", "Mark as Delivered"];
const itemNames = (ids) => ids.map((id) => products.find((p) => p.id === id)?.name || id).join(", ");
const time = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

function Badge({ type }) {
  return (
    <span className={`${s.badge} ${type === "weekly" ? s.weekly : s.once}`}>
      {type === "weekly" ? "Weekly Automated Drop" : "One-Time Order"}
    </span>
  );
}

function DeliverModal({ task, onClose, onDelivered }) {
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function finish(withOtp) {
    setBusy(true);
    setError("");
    try {
      if (withOtp) {
        const res = await api.verifyDeliveryOtp(task.id, otp);
        if (!res.success) {
          setError(res.message || "Wrong OTP.");
          setBusy(false);
          return;
        }
      }
      await onDelivered();
      setDone(true);
    } catch {
      setError("Could not mark as delivered. Try again.");
    }
    setBusy(false);
  }

  return (
    <div className={s.overlay} onKeyDown={(e) => e.key === "Escape" && !busy && onClose()}>
      <div className={s.modal} role="dialog" aria-modal="true" aria-label="Confirm delivery">
        {done ? (
          <>
            <div className={s.burst}>
              <svg className="checkmark" viewBox="0 0 52 52" width="64" height="64" aria-hidden="true">
                <path d="M12 27l10 10 19-21" />
              </svg>
            </div>
            <h2 role="status">Delivered! ₹{task.payout} earned</h2>
            <button className={s.primary} autoFocus onClick={onClose}>Continue</button>
          </>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); finish(true); }}>
            <h2>Customer delivery OTP</h2>
            <p>Ask {task.customer} for the 4-digit code.{DEMO && ` Demo code: ${task.otp}`}</p>
            <input className={s.otp} autoFocus inputMode="numeric" maxLength={4} aria-label="Delivery OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
            {error && <p role="alert" className={s.error}>{error}</p>}
            <button className={s.primary} disabled={busy || otp.length < 4}>{busy ? "Confirming…" : "Verify and deliver"}</button>
            <button type="button" className={s.ghost} disabled={busy} onClick={() => finish(false)}>Deliver without OTP</button>
            <button type="button" className={s.link} disabled={busy} onClick={onClose}>Cancel</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function DeliveryPage() {
  const [tasks, setTasks] = useState(null);
  const [online, setOnline] = useState(true);
  const [tab, setTab] = useState("active");
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getDeliveryTasks().then(setTasks);
  }, []);

  const pending = tasks?.filter((t) => t.status !== "delivered") || [];
  const completed = (tasks?.filter((t) => t.status === "delivered") || []).sort((a, b) => new Date(b.deliveredAt) - new Date(a.deliveredAt));
  const today = completed.filter((t) => new Date(t.deliveredAt).toDateString() === new Date().toDateString());
  const earnings = today.reduce((n, t) => n + t.payout, 0);
  const [active, ...queue] = pending;
  const step = active ? Math.max(0, FLOW.indexOf(active.status)) : 0;

  async function setStatus(id, status) {
    await api.updateDelivery(id, status);
    setTasks((list) => list.map((t) => (t.id === id ? { ...t, status, ...(status === "delivered" && { deliveredAt: new Date().toISOString() }) } : t)));
  }

  async function advance() {
    if (step === 2) return setModal(active);
    setBusy(true);
    setError("");
    try {
      await setStatus(active.id, FLOW[step + 1]);
    } catch {
      setError("Status not updated. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <main className={s.page}>
      <header className={s.header}>
        <div className={s.row}>
          <div className={s.status}>
            <button role="switch" aria-checked={online} aria-label="Online" className={s.switch} onClick={() => setOnline(!online)} />
            <b>{online ? "Online" : "Offline"}</b>
          </div>
          <span key={earnings} className={s.earnings}>Today ₹{earnings}</span>
        </div>
        <small>Completed deliveries: {today.length}</small>
      </header>

      <div className={s.tabs}>
        <button aria-pressed={tab === "active"} onClick={() => setTab("active")}>Active ({pending.length})</button>
        <button aria-pressed={tab === "done"} onClick={() => setTab("done")}>Completed ({completed.length})</button>
        <span style={{ transform: `translateX(${tab === "active" ? 0 : 100}%)` }} />
      </div>

      {!online && <p className={s.notice}>You are offline. Go online to update deliveries.</p>}
      {error && <p role="alert" className={s.error}>{error}</p>}
      {!tasks && <div className={`skeleton ${s.skel}`} />}

      {tasks && tab === "active" && (
        <section className={s.list}>
          {!active && <p className={s.empty}>All drops delivered. New tasks will appear here.</p>}
          {active && (
            <article key={active.id} className={`card ${s.active}`}>
              <div className={s.row}>
                <b>{active.id}</b>
                <Badge type={active.type} />
              </div>
              <div className={s.track}>
                <div className={s.fill} style={{ width: `${(step / 3) * 100}%` }} />
                <span className={`live-dot ${s.marker}`} style={{ left: `${(step / 3) * 100}%` }} />
              </div>
              <div>
                <small>Pickup</small>
                <b>Direct from Truck {TRUCK}</b>
              </div>
              <div className={s.row}>
                <div>
                  <small>Drop-off</small>
                  <h2>{active.customer}</h2>
                  <p>{active.address}</p>
                  <small>{active.distanceKm} km, ETA {active.etaMin} min</small>
                </div>
                <a className={s.phone} href={`tel:${active.phone}`} aria-label={`Call ${active.customer}`}>📞</a>
              </div>
              <p>{itemNames(active.items)}</p>
              <b className={s.money}>Earn ₹{active.payout}</b>
              <button key={step} className={`${s.primary} ${s.swap}`} disabled={!online || busy} onClick={advance}>
                {busy ? "Updating…" : ACTIONS[step]}
              </button>
            </article>
          )}

          {queue.length > 0 && <h2>Up next</h2>}
          {queue.map((t, i) => (
            <article key={t.id} className={`card ${s.item}`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className={s.row}>
                <b>{t.customer}</b>
                <b className={s.money}>₹{t.payout}</b>
              </div>
              <small>{t.address}, {t.items.length} {t.items.length === 1 ? "item" : "items"}</small>
              <Badge type={t.type} />
            </article>
          ))}
        </section>
      )}

      {tasks && tab === "done" && (
        <section className={s.list}>
          {!completed.length && <p className={s.empty}>No completed deliveries yet.</p>}
          {completed.map((t, i) => (
            <article key={t.id} className={`card ${s.item} ${s.row}`} style={{ animationDelay: `${i * 0.08}s` }}>
              <div>
                <b>{t.id}</b>
                <small>Delivered {time(t.deliveredAt)}</small>
              </div>
              <b className={s.money}>+₹{t.payout}</b>
            </article>
          ))}
        </section>
      )}

      {modal && <DeliverModal task={modal} onClose={() => setModal(null)} onDelivered={() => setStatus(modal.id, "delivered")} />}
    </main>
  );
}
