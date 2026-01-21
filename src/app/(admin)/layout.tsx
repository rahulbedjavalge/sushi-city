"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const TOKEN_KEY = "admin_token";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY) || "";
    setToken(saved);
  }, []);

  function saveToken() {
    localStorage.setItem(TOKEN_KEY, token);
    alert("Admin token saved on this browser ✅");
  }

  function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    alert("Admin token cleared");
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 border-r p-4 space-y-4">
        <div className="space-y-1">
          <div className="text-lg font-bold">Admin Dashboard</div>
          <div className="text-xs opacity-70">Sushi Delivery</div>
        </div>

        <nav className="space-y-2">
          <Link className="block rounded-lg px-3 py-2 border hover:bg-gray-50" href="/admin">
            Overview
          </Link>
          <Link className="block rounded-lg px-3 py-2 border hover:bg-gray-50" href="/admin/products/new">
            Add Product
          </Link>
          <Link className="block rounded-lg px-3 py-2 border hover:bg-gray-50" href="/admin/orders">
            Orders
          </Link>
          <Link className="block rounded-lg px-3 py-2 border hover:bg-gray-50" href="/">
            Open Shop
          </Link>
        </nav>

        <div className="pt-2 border-t space-y-2">
          <div className="text-sm font-medium">Admin Token (MVP)</div>
          <input
            className="w-full border rounded-lg p-2"
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Enter ADMIN_TOKEN"
          />
          <div className="flex gap-2">
            <button className="border rounded-lg px-3 py-2 text-sm" onClick={saveToken}>
              Save
            </button>
            <button className="border rounded-lg px-3 py-2 text-sm" onClick={clearToken}>
              Clear
            </button>
          </div>

          <div className="text-xs opacity-60">
            This is MVP security. Next we can add proper Supabase Auth for admin login.
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
