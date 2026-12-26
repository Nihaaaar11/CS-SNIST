// app/customer/page.js
"use client";

import { useEffect, useRef, useState } from "react";
import * as api from "../../lib/api";
import { farmers } from "../../lib/mockData";
import s from "./customer.module.css";

const CATS = [["All", "All"], ["Vegetables", "Fresh Veggies"], ["Fruits", "Fruits"], ["Dairy", "Dairy"], ["Leafy Greens", "Leafy Greens"], ["Grains", "Grains"]];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STEPS = ["Scheduled", "Farmer Packed", "Truck Picked Up", "Out for Delivery", "Delivered"];
const MARKET_MARKUP = 0.25; // demo estimate of middleman markup
const farmName = (id) => farmers.find((f) => f.id === id)?.farm || "local farm";

function Stepper({ qty, onChange, name }) {
  return (
    <div className={`${s.action} ${qty ? s.actionOn : ""}`}>
      {qty ? (
        <>
          <button onClick={() => onChange(-1)} aria-label={`Remove one ${name}`}>−</button>
          <b key={qty}>{qty}</b>
          <button onClick={() => onChange(1)} aria-label={`Add one ${name}`}>+</button>
        </>
      ) : (
        <button className={s.add} onClick={() => onChange(1)}>ADD</button>
      )}
    </div>
  );
}

function AutoModal({ product, existing, onClose, onSave }) {
  const [days, setDays] = useState(existing?.days || ["Mon"]);
  const [frequency, setFrequency] = useState(existing?.frequency || "Weekly");
  const [qty, setQty] = useState(existing?.qty || 1);
  const toggle = (d) => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]));

  return (
    <div className={`${s.overlay} ${s.center}`} onClick={onClose}>
      <div className={`card ${s.modal}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h2>{product.emoji} Automate {product.name}</h2>
        <p>Delivery days</p>
        <div className={s.chips}>
          {DAYS.map((d) => (
            <button key={d} aria-pressed={days.includes(d)} onClick={() => toggle(d)}>{d}</button>
          ))}
        </div>
        <p>Frequency</p>
        <div className={s.chips}>
          {["Weekly", "Bi-weekly"].map((f) => (
            <button key={f} aria-pressed={frequency === f} onClick={() => setFrequency(f)}>{f}</button>
          ))}
        </div>
        <p>Quantity ({product.weight} each)</p>
        <Stepper qty={qty} name={product.name} onChange={(n) => setQty((q) => Math.max(1, q + n))} />
        <button className="btn" disabled={!days.length} onClick={() => onSave({ productId: product.id, days, frequency, qty, active: true })}>
          {days.length ? "Save automation" : "Pick a day"}
        </button>
      </div>
    </div>
  );
}

export default function CustomerPage() {
  const [tab, setTab] = useState("shop");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState(null);
  const [subs, setSubs] = useState([]);
  const [cart, setCart] = useState({});
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(null);
  const [order, setOrder] = useState(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pill, setPill] = useState({ left: 0, width: 0 });
  const pillsRef = useRef(null);

  useEffect(() => {
    api.getProducts().then(setProducts);
    api.getSubscriptions().then(setSubs);
    const esc = (e) => e.key === "Escape" && (setDrawer(false), setModal(null));
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  useEffect(() => {
    const el = pillsRef.current?.querySelector('[aria-pressed="true"]');
    if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [cat, tab]);

  useEffect(() => {
    if (!order || step >= STEPS.length - 1) return;
    const t = setTimeout(() => setStep((x) => x + 1), 3000);
    return () => clearTimeout(t);
  }, [order, step]);

  const find = (id) => products?.find((p) => p.id === id);
  const items = Object.entries(cart)
    .map(([id, qty]) => {
      const p = find(id);
      return p ? { ...p, qty } : null;
    })
    .filter(Boolean);
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const fee = subtotal >= 199 ? 0 : 25;
  const active = subs.filter((x) => x.active && find(x.productId));
  const shown = products?.filter(
    (p) => (cat === "All" || p.category === cat) && p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  function change(id, delta) {
    setCart((c) => {
      const next = { ...c, [id]: (c[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  async function attempt(fn) {
    setError("");
    try {
      await fn();
    } catch {
      setError("That didn't save. Check your connection and try again.");
    }
  }

  const saveSub = (data) =>
    attempt(async () => {
      const old = subs.find((x) => x.productId === data.productId);
      if (old) {
        await api.updateSubscription(old.id, data);
        setSubs((l) => l.map((x) => (x.id === old.id ? { ...x, ...data } : x)));
      } else {
        const created = await api.saveSubscription(data);
        setSubs((l) => [...l, created]);
      }
      setModal(null);
    });

  const toggleSub = (sub) =>
    attempt(async () => {
      await api.updateSubscription(sub.id, { active: !sub.active });
      setSubs((l) => l.map((x) => (x.id === sub.id ? { ...x, active: !x.active } : x)));
    });

  const removeSub = (id) =>
    attempt(async () => {
      await api.deleteSubscription(id);
      setSubs((l) => l.filter((x) => x.id !== id));
    });

  async function checkout() {
    setBusy(true);
    await attempt(async () => {
      const res = await api.placeOrder({ items: items.map(({ id, qty }) => ({ id, qty })), total: subtotal + fee });
      setOrder(res);
      setStep(0);
      setCart({});
    });
    setBusy(false);
  }

  return (
    <main className={s.page} data-cart={count > 0 || order ? "" : undefined}>
      <header className={s.header}>
        <div className={s.location}>📍 Delivering to: <b>Home</b></div>
        <input type="search" className={s.search} placeholder="Search tomatoes, milk, rice" aria-label="Search produce" value={query} onChange={(e) => { setQuery(e.target.value); setTab("shop"); }} />
        <div className={s.tabs}>
          <span className={s.slider} style={{ transform: `translateX(${tab === "shop" ? 0 : 100}%)` }} />
          <button aria-pressed={tab === "shop"} onClick={() => setTab("shop")}>Shop Now</button>
          <button aria-pressed={tab === "auto"} onClick={() => setTab("auto")}>Weekly Auto-Deliver</button>
        </div>
      </header>

      {error && <p role="alert" className={s.error}>{error}</p>}

      {tab === "shop" ? (
        <>
          <nav className={s.pills} ref={pillsRef}>
            <span className={s.indicator} style={pill} />
            {CATS.map(([id, label]) => (
              <button key={id} aria-pressed={cat === id} onClick={() => setCat(id)}>{label}</button>
            ))}
          </nav>
          <section className={s.grid} key={cat}>
            {!shown && [1, 2, 3, 4].map((n) => <div key={n} className={`skeleton ${s.skel}`} />)}
            {shown?.map((p, i) => (
              <article key={p.id} className={`card ${s.product}`} style={{ animationDelay: `${i * 0.06}s` }}>
                <div className={s.visual} aria-hidden="true">{p.emoji}</div>
                <span className={s.badge}>Direct from {farmName(p.farmerId)}</span>
                <h3>{p.name}</h3>
                <small>{p.weight}</small>
                <div className={s.row}>
                  <b>₹{p.price}</b>
                  <Stepper qty={cart[p.id] || 0} name={p.name} onChange={(n) => change(p.id, n)} />
                </div>
                <button className={s.auto} onClick={() => setModal(p)}>
                  🔁 {subs.some((x) => x.productId === p.id) ? "Edit Weekly Auto" : "Weekly Auto"}
                </button>
              </article>
            ))}
          </section>
          {shown?.length === 0 && <p className={s.empty}>No produce matches. Try another search or category.</p>}
        </>
      ) : (
        <section className={s.list}>
          <h2>My Weekly Automations</h2>
          {!subs.length && <p className={s.empty}>No automations yet. Tap Weekly Auto on any product.</p>}
          {subs.map((sub) => {
            const p = find(sub.productId);
            if (!p) return null;
            return (
              <div key={sub.id} className={`card ${s.sub} ${sub.active ? "" : s.paused}`}>
                <span className={s.subIcon}>{p.emoji}</span>
                <div className={s.grow}>
                  <b>{p.name} × {sub.qty}</b>
                  <small>{sub.frequency || "Weekly"} on {sub.days.join(", ")}</small>
                  <button className={s.link} onClick={() => setModal(p)}>Edit</button>
                  <button className={`${s.link} ${s.danger}`} onClick={() => removeSub(sub.id)}>Delete</button>
                </div>
                <button role="switch" aria-checked={sub.active} aria-label={`${p.name} automation active`} className={s.switch} onClick={() => toggleSub(sub)} />
              </div>
            );
          })}
        </section>
      )}

      {(count > 0 || order) && (
        <button className={s.cartBar} onClick={() => setDrawer(true)}>
          {count ? (
            <>
              <span key={count} className={s.count}>{count} {count === 1 ? "item" : "items"}</span>
              <b>View cart, ₹{subtotal}</b>
            </>
          ) : (
            <><span className="live-dot" /><b>Track order: {STEPS[step]}</b></>
          )}
        </button>
      )}

      {drawer && (
        <div className={s.overlay} onClick={() => setDrawer(false)}>
          <aside className={s.drawer} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={s.row}>
              <h2>{order && !count ? "Order confirmed" : "Your cart"}</h2>
              <button className={s.link} onClick={() => setDrawer(false)}>Close</button>
            </div>

            {order && !count ? (
              <>
                <svg className={`checkmark ${s.check}`} viewBox="0 0 52 52"><path d="M12 27l10 10 19-21" /></svg>
                <p className={s.empty}>Order {order.id}</p>
                <ol className={s.timeline}>
                  {STEPS.map((label, i) => (
                    <li key={label} className={i <= step ? s.done : ""}>
                      <span className={i === step ? "live-dot" : s.dot} />
                      {label}
                    </li>
                  ))}
                </ol>
                <button className="btn" onClick={() => { setOrder(null); setDrawer(false); }}>Done</button>
              </>
            ) : (
              <>
                <h4>One-time items</h4>
                {!items.length && <small>Your cart is empty.</small>}
                {items.map((i) => (
                  <div key={i.id} className={s.row}>
                    <span className={s.grow}>{i.emoji} {i.name}<small>₹{i.price} × {i.qty}</small></span>
                    <Stepper qty={i.qty} name={i.name} onChange={(n) => change(i.id, n)} />
                  </div>
                ))}
                <h4>Scheduled weekly (billed on delivery day)</h4>
                {!active.length && <small>No active automations.</small>}
                {active.map((x) => (
                  <div key={x.id} className={s.row}>
                    <span>{find(x.productId).emoji} {find(x.productId).name} × {x.qty}<small>{x.days.join(", ")}</small></span>
                    <span>₹{find(x.productId).price * x.qty}</span>
                  </div>
                ))}
                {count > 0 && (
                  <>
                    <hr />
                    <div className={s.row}><span>Item total</span><span>₹{subtotal}</span></div>
                    <div className={s.row}><span>Delivery fee (free from ₹199)</span><span>{fee ? `₹${fee}` : "Free"}</span></div>
                    <div className={s.row}><b>To pay</b><b>₹{subtotal + fee}</b></div>
                    <p className={s.savings}>🌱 Zero Middleman, Direct from Farm: you save about ₹{Math.round(subtotal * MARKET_MARKUP)}</p>
                    <button className="btn" disabled={busy} onClick={checkout}>{busy ? "Placing order…" : "Place order"}</button>
                  </>
                )}
                {error && <p role="alert" className={s.error}>{error}</p>}
              </>
            )}
          </aside>
        </div>
      )}

      {modal && (
        <AutoModal product={modal} existing={subs.find((x) => x.productId === modal.id)} onClose={() => setModal(null)} onSave={saveSub} />
      )}
    </main>
  );
}

