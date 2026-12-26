// app/layout.js
import Link from "next/link";
import "../styles/globals.css";

export const metadata = {
  title: "FarmDirect",
  description: "Fresh produce, straight from farm to home",
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Link href="/" className="switch-role">⇄ Switch Role</Link>
      </body>
    </html>
  );
}

