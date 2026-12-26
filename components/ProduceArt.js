// components/ProduceArt.js
// Clean, studio-shaded geometric vector artwork for produce items (no emojis, instant Retina rendering)

const palettes = {
  p1: "#faf3f2",
  p2: "#f8f3f7",
  p3: "#eff6f0",
  p4: "#f3f6f9",
  p5: "#fbf6eb",
  p6: "#fbf9ed",
  p7: "#f6f4ee",
};

export function ProduceArt({ id, name = "", size = 96 }) {
  const key = id && palettes[id] ? id : guessId(name);
  const bg = palettes[key] || "#f3f4f0";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: bg,
        display: "grid",
        placeItems: "center",
        borderRadius: "inherit",
        overflow: "hidden",
      }}
      aria-hidden="true"
    >
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        {key === "p1" && (
          <>
            <ellipse cx="60" cy="96" rx="34" ry="7" fill="#d9c6c3" opacity="0.65" />
            <circle cx="44" cy="68" r="24" fill="#d62828" />
            <circle cx="40" cy="62" r="20" fill="#e5383b" />
            <ellipse cx="34" cy="54" rx="7" ry="4" transform="rotate(-25 34 54)" fill="#ff8f8f" opacity="0.65" />
            <circle cx="72" cy="64" r="26" fill="#ba181b" />
            <circle cx="68" cy="58" r="22" fill="#e5383b" />
            <ellipse cx="60" cy="49" rx="8" ry="4.5" transform="rotate(-22 60 49)" fill="#ff9e9e" opacity="0.65" />
            <path d="M68 35c-2-8-6-11-11-12 2 6 4 10 8 13" stroke="#2d6a4f" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M68 35c6-7 12-8 16-6-4 5-8 8-14 9" fill="#40916c" />
            <path d="M68 36c-7-5-14-4-17-1 5 4 10 6 16 4" fill="#2d6a4f" />
            <path d="M44 45c-4-5-9-5-12-3 4 4 8 6 12 6" fill="#40916c" />
          </>
        )}
        {key === "p2" && (
          <>
            <ellipse cx="60" cy="96" rx="34" ry="7" fill="#d8ccd5" opacity="0.7" />
            <path d="M44 42c-16 8-22 24-16 38 6 12 26 14 34 4 8-10 4-30-10-42-2-2-4-6-4-10l-4 10Z" fill="#7c2d5e" />
            <path d="M43 44c-11 8-16 22-11 33 4 9 18 11 24 3 5-8 2-24-8-36" fill="#9d4179" opacity="0.85" />
            <path d="M72 34c-18 10-25 28-18 44 6 14 29 16 39 4 9-11 5-33-11-48-2-3-4-8-4-12-3 4-4 9-6 12Z" fill="#8b2e64" />
            <path d="M72 37c-13 9-18 25-13 38 5 11 21 13 28 3 7-9 4-27-8-41" fill="#b84a85" />
            <ellipse cx="67" cy="57" rx="5" ry="12" transform="rotate(-18 67 57)" fill="#e3a7c7" opacity="0.45" />
            <path d="M70 25l4-6M75 25l1-7M79 26l4-5" stroke="#b08968" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {key === "p3" && (
          <>
            <ellipse cx="60" cy="96" rx="30" ry="6.5" fill="#c7d9cb" opacity="0.7" />
            <path d="M60 92c0-20 4-40 16-54 14 14 14 36 0 48-5 4-10 6-16 6Z" fill="#1b4332" />
            <path d="M60 92c-2-22-8-44-24-58-16 16-14 40 2 52 6 5 14 6 22 6Z" fill="#2d6a4f" />
            <path d="M59 90c-2-26 2-52 14-66 16 16 16 44 0 58-4 4-9 6-14 8Z" fill="#40916c" />
            <path d="M60 90c-2-22-2-42-12-56-10 16-8 38 2 50 3 3 6 5 10 6Z" fill="#52b788" />
            <path d="M58 88c2-18 4-36 12-50" stroke="#95d5b2" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            <rect x="46" y="76" width="28" height="8" rx="4" fill="#d4a373" />
            <path d="M46 80h28" stroke="#b08968" strokeWidth="1.5" />
          </>
        )}
        {key === "p4" && (
          <>
            <ellipse cx="60" cy="99" rx="24" ry="6" fill="#cfd8e3" opacity="0.75" />
            <rect x="44" y="21" width="32" height="9" rx="4" fill="#1f2937" />
            <path d="M47 30h26v11l9 15v35c0 4.4-3.6 8-8 8H46c-4.4 0-8-3.6-8-8V56l9-15V30Z" fill="#ffffff" stroke="#d1dae6" strokeWidth="2" />
            <path d="M40 58h40v33c0 3.3-2.7 6-6 6H46c-3.3 0-6-2.7-6-6V58Z" fill="#f8fafc" />
            <path d="M40 58c12-4 28 4 40 0v5c-12 4-28-4-40 0v-5Z" fill="#e2e8f0" />
            <rect x="45" y="45" width="4" height="44" rx="2" fill="#e8f0fa" />
            <circle cx="60" cy="76" r="9" fill="#0c831f" opacity="0.12" />
            <path d="M60 70c0 0-5 5-5 8a5 5 0 0 0 10 0c0-3-5-8-5-8Z" fill="#0c831f" />
          </>
        )}
        {key === "p5" && (
          <>
            <ellipse cx="60" cy="96" rx="34" ry="7" fill="#dfd2b4" opacity="0.75" />
            <path d="M52 38c18-6 36 8 34 28-2 18-20 30-34 26-10-3-16-14-14-26 2-12 4-24 14-28Z" fill="#f48c06" />
            <path d="M46 42c16-4 32 8 30 26-2 16-18 27-30 24-12-3-18-16-16-28 2-12 6-20 16-22Z" fill="#faa307" />
            <path d="M46 42c10-2 18 4 22 14-8-6-18-6-26 4-2-8-1-16 4-18Z" fill="#ffba08" opacity="0.9" />
            <ellipse cx="42" cy="57" rx="6" ry="11" transform="rotate(14 42 57)" fill="#ffe082" opacity="0.65" />
            <path d="M56 38c2-8 6-12 10-14" stroke="#5c4033" strokeWidth="3" strokeLinecap="round" />
            <path d="M60 32c10-8 22-8 28-2-8 8-18 10-28 6Z" fill="#2d6a4f" />
            <path d="M62 31c8-4 15-4 22-1" stroke="#74c69d" strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}
        {key === "p6" && (
          <>
            <ellipse cx="60" cy="96" rx="34" ry="6.5" fill="#dcd6b6" opacity="0.75" />
            <path d="M36 36c2 28 22 48 52 50 4-3 5-8 1-11-22-4-36-18-40-40-3-4-10-4-13 1Z" fill="#ca8a04" />
            <path d="M42 30c3 29 22 49 52 50 5-2 6-8 2-12-22-5-36-19-41-40-3-4-10-3-13 2Z" fill="#eab308" />
            <path d="M48 28c4 28 22 46 48 46 4-2 5-7 1-11-20-5-32-18-36-37-3-4-10-3-13 2Z" fill="#facc15" />
            <path d="M51 31c4 21 17 36 39 40" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
            <rect x="38" y="22" width="14" height="8" rx="3" transform="rotate(-18 38 22)" fill="#78350f" />
          </>
        )}
        {key === "p7" && (
          <>
            <ellipse cx="60" cy="97" rx="34" ry="7" fill="#d9d2c2" opacity="0.75" />
            <path d="M28 62c6-16 20-26 32-26s26 10 32 26H28Z" fill="#fefdf9" stroke="#e5e2d9" strokeWidth="2" />
            <ellipse cx="48" cy="49" rx="3" ry="1.4" transform="rotate(-22 48 49)" fill="#e7e3d8" />
            <ellipse cx="58" cy="46" rx="3" ry="1.4" transform="rotate(14 58 46)" fill="#e7e3d8" />
            <ellipse cx="68" cy="50" rx="3" ry="1.4" transform="rotate(-8 68 50)" fill="#e7e3d8" />
            <ellipse cx="53" cy="55" rx="3" ry="1.4" transform="rotate(18 53 55)" fill="#e7e3d8" />
            <ellipse cx="65" cy="57" rx="3" ry="1.4" transform="rotate(-18 65 57)" fill="#e7e3d8" />
            <ellipse cx="42" cy="56" rx="3" ry="1.4" transform="rotate(10 42 56)" fill="#e7e3d8" />
            <path d="M24 62h72c-2 20-16 32-36 32S26 82 24 62Z" fill="#9c6644" />
            <path d="M28 66h64c-2 16-14 25-32 25S30 82 28 66Z" fill="#b08968" />
            <path d="M24 62h72" stroke="#7f5539" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {key === "default" && (
          <>
            <ellipse cx="60" cy="94" rx="28" ry="6" fill="#d5dfd6" opacity="0.7" />
            <path d="M60 88V52" stroke="#2d6a4f" strokeWidth="4" strokeLinecap="round" />
            <path d="M60 56c0-16-12-26-28-26 0 16 12 26 28 26Z" fill="#40916c" />
            <path d="M60 64c0-15 11-24 26-24 0 15-11 24-26 24Z" fill="#0c831f" />
          </>
        )}
      </svg>
    </div>
  );
}

function guessId(name = "") {
  const n = name.toLowerCase();
  if (n.includes("tomato")) return "p1";
  if (n.includes("onion")) return "p2";
  if (n.includes("spinach") || n.includes("green")) return "p3";
  if (n.includes("milk") || n.includes("dairy")) return "p4";
  if (n.includes("mango")) return "p5";
  if (n.includes("banana")) return "p6";
  if (n.includes("rice") || n.includes("grain")) return "p7";
  return "default";
}
