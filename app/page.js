// app/page.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "../lib/api";
import styles from "./page.module.css";

const roles = [
  { id: "customer", title: "Customer", text: "Order fresh produce and set weekly deliveries", icon: "🛒", path: "/customer", accent: "#0c831f" },
  { id: "farmer", title: "Farmer", text: "List your harvest and get paid at pickup", icon: "🌾", path: "/farmer", accent: "#b45309" },
  { id: "truck", title: "Truck Driver", text: "Collect from farms and verify pickup OTPs", icon: "🚚", path: "/truck", accent: "#0f172a" },
  { id: "delivery", title: "Gig Worker", text: "Deliver orders to homes and earn per drop", icon: "🛵", path: "/delivery", accent: "#2563eb" },
];

function RoleCard({ role, index }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      await login(role.id, data.get("identifier"), data.get("password"));
      router.push(role.path);
    } catch {
      setError("Login failed. Check your details and try again.");
    }
  }

  return (
    <form
      onSubmit={handleLogin}
      className={`card ${styles.roleCard}`}
      style={{ "--accent": role.accent, animationDelay: `${index * 0.1}s` }}
    >
      <div className={styles.head}>
        <span className={styles.icon} aria-hidden="true">{role.icon}</span>
        <div>
          <h2>{role.title}</h2>
          <p>{role.text}</p>
        </div>
      </div>
      <input name="identifier" className={styles.input} placeholder="Phone or email" aria-label={`${role.title} phone or email`} required />
      <input name="password" type="password" className={styles.input} placeholder="Password" aria-label={`${role.title} password`} required />
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <button type="submit" className={styles.secondary}>Log in</button>
      <button type="button" className={styles.demo} onClick={() => router.push(role.path)}>
        Quick Demo Login
      </button>
    </form>
  );
}

export default function HomePage() {
  return (
    <main className={styles.page} data-home>
      <div className={styles.mesh} aria-hidden="true" />
      <header className={styles.hero}>
        <h1>Farm to your door, with no godown in between</h1>
        <p>Choose your role to continue.</p>
      </header>
      <div className={styles.grid}>
        {roles.map((role, i) => (
          <RoleCard key={role.id} role={role} index={i} />
        ))}
      </div>
    </main>
  );
}

