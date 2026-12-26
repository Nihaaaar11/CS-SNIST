// app/farmer/page.js
"use client";

import { useEffect, useRef, useState } from "react";
import * as api from "../../lib/api";
import { farmers } from "../../lib/mockData";
import s from "./farmer.module.css";

const farmer = farmers[0];
const DEMO = !process.env.NEXT_PUBLIC_API_URL;
const CATEGORIES = ["Vegetables", "Fruits", "Dairy", "Leafy Greens", "Grains"];
const SLOTS = ["5:00 – 7:00 AM", "7:00 – 9:00 AM", "4:00 – 6:00 PM"];
const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;
const when = (d) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function CountUp({ value, format }) {
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const from = shownRef.current;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 800);
      const next = Math.round(from + (value - from) * (1 - (1 - t) ** 3));
      shownRef.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return format(shown);
}

function HarvestModal({ listings, onClose, onSave }) {
  const [closing, setClosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0], stockKg: "", price: "", readyBy: SLOTS[0] });
  const field = (key) => ({ value: form[key], required: true, onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && setClosing(true);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  function changeName(e) {
    const name = e.target.value;
    const match = listings.find((l) => l.name.toLowerCase() === name.trim().toLowerCase());
    setForm((f) => match
      ? { ...f, name, category: match.category, stockKg: match.stockKg, price: match.price, readyBy: match.readyBy || f.readyBy }
      : { ...f, name });
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave({ ...form, name: form.name.trim(), stockKg: Number(form.stockKg), price: Number(form.price) });
      setClosing(true);
    } catch {
      setError("Harvest not saved. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <div className={`${s.overlay} ${closing ? s.fadeOut : ""}`} onClick={() => setClosing(true)}>
      <form
        className={`${s.sheet} ${closing ? s.sheetOut : ""}`}
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        onAnimationEnd={(e) => closing && e.target === e.currentTarget && onClose()}
      >
        <h2>Add / Update Harvest</h2>
        <label>Product name
          <input {...field("name")} onChange={changeName} list="listing-names" />
        </label>
        <datalist id="listing-names">{listings.map((l) => <option key={l.id} value={l.name} />)}</datalist>
        <label>Category
          <select {...field("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <div className={s.two}>
          <label>Stock (kg)<input type="number" min="0" inputMode="decimal" {...field("stockKg")} /></label>
          <label>Price (₹/kg)<input type="number" min="1" inputMode="decimal" {...field("price")} /></label>
        </div>
        <label>Ready by
          <select {...field("readyBy")}>{SLOTS.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        {error && <p role="alert" className={s.error}>{error}</p>}
        <button className={`btn ${s.big}`} disabled={busy}>{busy ? "Saving…" : "Save harvest"}</button>
        <button type="button" className={s.ghost} onClick={() => setClosing(true)}>Cancel</button>
      </form>
    </div>
  );
}

function Pickup({ stop, truck, onVerify, index }) {
  const stage = stop.status === "paid" ? 2 : stop.status === "verified" ? 1 : 0;
  const labels = ["Awaiting Pickup", "OTP Verified & Payment Triggered", `Paid ${rupees(stop.amount)}`];

  return (
    <article className={`card ${s.pickup}`} style={{ animationDelay: `${index * 0.1}s` }}>
      <div className={s.row}>
        <span className={s.truck}><span className="live-dot" /> Truck {truck.id}, ETA {stop.eta}</span>
        <span key={stage} className={`${s.badge} ${s[`stage${stage}`]}`}>{labels[stage]}</span>
      </div>

      <div className={s.demand}>
        <strong>{stop.weightKg} kg</strong>
        <span>{rupees(stop.amount)}</span>
      </div>
      <ul>
        {stop.demand?.map((d) => (
          <li key={d.name}>
            <b>{d.name}: {d.oneTimeKg + d.weeklyKg} kg</b>
            <small>{d.oneTimeKg} kg one-time + {d.weeklyKg} kg weekly</small>
          </li>
        ))}
      </ul>

      {stage === 0 ? (
        <div className={s.otp}>
          <span>Pickup OTP</span>
          <strong>{stop.otp}</strong>
          <small>Share only after your produce is weighed and loaded</small>
        </div>
      ) : (
        <div className={s.done}>
          <svg className="checkmark" viewBox="0 0 52 52" width="56" height="56" aria-hidden="true">
            <path d="M12 27l10 10 19-21" />
          </svg>
          <b>{stage === 1 ? "Sending your payment…" : "Money sent to your account"}</b>
        </div>
      )}

      {DEMO && stage === 0 && (
        <button className={`btn ${s.big}`} onClick={() => onVerify(stop)}>Demo: driver enters OTP</button>
      )}
    </article>
  );
}

export default function FarmerPage() {
  const [route, setRoute] = useState(null);
  const [listings, setListings] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [modal, setModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const timersRef = useRef([]);

  useEffect(() => {
    api.getTruckRoute().then(setRoute);
    api.getFarmerListings(farmer.id).then(setListings);
    api.getPayoutStatus(farmer.id).then(setPayouts);
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const stops = route?.stops.filter((x) => x.farmerId === farmer.id) || [];
  const sum = (list, key) => list.reduce((n, x) => n + x[key], 0);
  const today = new Date().toDateString();
  const stats = [
    ["Today's orders", sum(stops, "weightKg"), (n) => `${n} kg`],
    ["Pending pickup value", sum(stops.filter((x) => x.status === "pending"), "amount"), rupees],
    ["Total paid today", sum(payouts.filter((p) => p.status === "paid" && new Date(p.date).toDateString() === today), "amount"), rupees],
  ];

  const setStatus = (id, status) =>
    setRoute((r) => ({ ...r, stops: r.stops.map((x) => (x.id === id ? { ...x, status } : x)) }));

  async function verify(stop) {
    setError("");
    try {
      const res = await api.verifyPickupOtp(stop.id, stop.otp);
      if (!res.success) return setError(res.message);
      setStatus(stop.id, "verified");
      const timer = setTimeout(() => {
        setStatus(stop.id, "paid");
        setPayouts((p) => [{ id: `PAY-${stop.id}`, farmerId: farmer.id, amount: stop.amount, status: "paid", date: new Date().toISOString() }, ...p]);
      }, 1800);
      timersRef.current.push(timer);
    } catch {
      setError("Verification failed. No payment was confirmed.");
    }
  }

  async function refresh() {
    setRefreshing(true);
    const [data] = await Promise.all([
      api.getPayoutStatus(farmer.id),
      new Promise((r) => setTimeout(r, 1200)),
    ]);
    setPayouts((current) => DEMO ? current.map((p) => ({ ...p, status: "paid" })) : data);
    setRefreshing(false);
  }

  async function saveHarvest(data) {
    const old = listings.find((l) => l.name.toLowerCase() === data.name.toLowerCase());
    if (old) {
      await api.updateListing(farmer.id, old.id, data);
      setListings((list) => list.map((l) => (l.id === old.id ? { ...l, ...data } : l)));
    } else {
      const created = await api.createListing(farmer.id, data);
      setListings((list) => [...list, created]);
    }
  }

  return (
    <main className={s.page}>
      <header className={s.header}>
        <div>
          <h1>{farmer.farm}</h1>
          <p>{farmer.name}, {farmer.village}</p>
        </div>
        <button className={`btn ${s.big}`} onClick={() => setModal(true)}>+ Add harvest</button>
      </header>

      <section className={s.stats}>
        {stats.map(([label, value, format], i) => (
          <div key={label} className={`card ${s.stat}`} style={{ animationDelay: `${i * 0.08}s` }}>
            <small>{label}</small>
            <strong><CountUp value={value} format={format} /></strong>
          </div>
        ))}
      </section>

      {error && <p role="alert" className={s.error}>{error}</p>}

      <h2>Pickup requests</h2>
      <section className={s.grid}>
        {!route && <div className={`skeleton ${s.skel}`} />}
        {stops.map((stop, i) => <Pickup key={stop.id} stop={stop} truck={route} onVerify={verify} index={i} />)}
      </section>

      <h2>My harvest</h2>
      <section className={`card ${s.list}`}>
        {listings.map((l) => (
          <div key={l.id} className={s.row}>
            <span>{l.emoji || "🌱"} <b>{l.name}</b><small>{l.stockKg} kg{l.readyBy && `, ready ${l.readyBy}`}</small></span>
            <b>₹{l.price}/{l.unit || "kg"}</b>
          </div>
        ))}
      </section>

      <div className={s.row}>
        <h2>Payout history</h2>
        <button className={s.ghost} disabled={refreshing} onClick={refresh}>
          {DEMO ? "Simulate Payment Refresh" : "Refresh payments"}
        </button>
      </div>
      <section className={s.grid}>
        {payouts.map((p) => refreshing ? (
          <div key={p.id} className={`skeleton ${s.payoutSkel}`} />
        ) : (
          <div key={p.id} className={`card ${s.row} ${s.payout}`}>
            <span>
              <b>{rupees(p.amount)}</b>
              <small>{p.status === "paid" ? "Verified" : "Started"} {when(p.date)}</small>
            </span>
            <span className={`${s.badge} ${p.status === "paid" ? s.stage2 : s.stage1}`}>
              {p.status === "paid" ? "✓ Paid" : "Processing"}
            </span>
          </div>
        ))}
      </section>

      {modal && <HarvestModal listings={listings} onClose={() => setModal(false)} onSave={saveHarvest} />}
    </main>
  );
}
