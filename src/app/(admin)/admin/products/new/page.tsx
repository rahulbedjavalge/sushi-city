"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type Category = { id: string; name: string };

export default function AdminNewProductPage() {
  const [adminToken, setAdminToken] = useState("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<string>("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceEuros, setPriceEuros] = useState("7.90");
  const [imageUrl, setImageUrl] = useState("");

  const [status, setStatus] = useState<string>("");

  // load categories for dropdown
  useEffect(() => {
    async function loadCats() {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name")
        .order("sort_order", { ascending: true });

      if (error) {
        console.error(error);
        setStatus("Failed to load categories: " + error.message);
        return;
      }
      setCategories(data ?? []);
    }
    loadCats();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Saving...");

    // Convert "7.90" or "7,90" to cents
    const normalized = priceEuros.replace(",", ".");
    const price = Math.round(Number(normalized) * 100);

    if (!adminToken) {
      setStatus("Please enter Admin Token");
      return;
    }
    if (!name.trim()) {
      setStatus("Name is required");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setStatus("Price is invalid");
      return;
    }

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-token": adminToken,
      },
      body: JSON.stringify({
        category_id: categoryId || null,
        name: name.trim(),
        description: description.trim() ? description.trim() : null,
        price_cents: price,
        image_url: imageUrl.trim() ? imageUrl.trim() : null,
      }),
    });

    const json = await res.json();

    if (!res.ok) {
      setStatus("Error: " + (json?.error ? JSON.stringify(json.error) : "Unknown error"));
      return;
    }

    setStatus("Saved ✅ Product ID: " + json.product_id);

    // reset form (keep token)
    setName("");
    setDescription("");
    setPriceEuros("7.90");
    setImageUrl("");
  }

  return (
    <div className="p-6 max-w-xl space-y-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Admin: Add Product</h1>
        <p className="text-sm opacity-70">Adds a product into Supabase (secure API)</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="text-sm">Admin Token</label>
          <input
            className="w-full border rounded-lg p-2"
            value={adminToken}
            onChange={(e) => setAdminToken(e.target.value)}
            placeholder="Enter ADMIN_TOKEN"
            type="password"
          />
        </div>

        <div>
          <label className="text-sm">Category</label>
          <select
            className="w-full border rounded-lg p-2"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm">Name</label>
          <input
            className="w-full border rounded-lg p-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. California Roll"
          />
        </div>

        <div>
          <label className="text-sm">Description</label>
          <textarea
            className="w-full border rounded-lg p-2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Crab, avocado, cucumber"
          />
        </div>

        <div>
          <label className="text-sm">Price (EUR)</label>
          <input
            className="w-full border rounded-lg p-2"
            value={priceEuros}
            onChange={(e) => setPriceEuros(e.target.value)}
            placeholder="7.90"
          />
        </div>

        <div>
          <label className="text-sm">Image URL (temporary)</label>
          <input
            className="w-full border rounded-lg p-2"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
          />
          <p className="text-xs opacity-60 mt-1">
            Next step we will replace this with real upload to Supabase Storage.
          </p>
        </div>

        <button className="rounded-xl border px-4 py-2 font-medium" type="submit">
          Save Product
        </button>
      </form>

      {status ? <div className="text-sm opacity-80 whitespace-pre-wrap">{status}</div> : null}

      <div className="text-sm">
        Test URL: <span className="font-mono">/admin/products/new</span>
      </div>
    </div>
  );
}
