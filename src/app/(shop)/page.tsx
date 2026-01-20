"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

type Category = { id: string; name: string; sort_order: number };
type Product = {
  id: string;
  name: string;
  description: string | null;
  price_cents: number;
  category_id: string | null;
  is_available: boolean;
  sort_order: number;
};

export default function ShopHomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    async function loadMenu() {
      setLoading(true);
      setErrorMsg("");

      const { data: catData, error: catErr } = await supabase
        .from("categories")
        .select("id,name,sort_order")
        .order("sort_order", { ascending: true });

      const { data: prodData, error: prodErr } = await supabase
        .from("products")
        .select("id,name,description,price_cents,category_id,is_available,sort_order")
        .order("sort_order", { ascending: true });

      if (catErr || prodErr) {
        setErrorMsg(catErr?.message || prodErr?.message || "Failed to load menu");
      }

      setCategories(catData ?? []);
      setProducts(prodData ?? []);
      setLoading(false);
    }

    loadMenu();
  }, []);

  if (loading) return <div className="p-6">Loading menu...</div>;
  if (errorMsg) return <div className="p-6 text-red-600">Error: {errorMsg}</div>;

  return (
    <div className="p-6 space-y-10">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Sushi Delivery</h1>
        <p className="text-sm opacity-70">Menu loaded from Supabase ✅</p>
      </div>

      {categories.map((c) => {
        const items = products.filter((p) => p.category_id === c.id && p.is_available);
        if (items.length === 0) return null;

        return (
          <section key={c.id} className="space-y-3">
            <h2 className="text-xl font-semibold">{c.name}</h2>

            <div className="grid gap-3">
              {items.map((p) => (
                <div key={p.id} className="rounded-xl border p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-medium">{p.name}</div>
                      {p.description ? (
                        <div className="text-sm opacity-70">{p.description}</div>
                      ) : null}
                    </div>

                    <div className="font-semibold">
                      {(p.price_cents / 100).toFixed(2)} €
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
