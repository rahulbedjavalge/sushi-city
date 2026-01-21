import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";

const BodySchema = z.object({
  category_id: z.string().uuid().nullable().optional(),
  name: z.string().min(2),
  description: z.string().nullable().optional(),
  price_cents: z.number().int().min(0),
  image_url: z.string().url().nullable().optional(),
});

export async function POST(req: Request) {
  try {
    const token = req.headers.get("x-admin-token");
    if (!token || token !== process.env.ADMIN_TOKEN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const raw = await req.text();
    if (!raw) {
      return NextResponse.json({ error: "Empty body" }, { status: 400 });
    }

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "Body is not valid JSON" }, { status: 400 });
    }

    const parsed = BodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const { category_id = null, name, description = null, price_cents, image_url = null } = parsed.data;
    const sb = supabaseServer();

    const { data: product, error: prodErr } = await sb
      .from("products")
      .insert([{ category_id, name, description, price_cents }])
      .select("id")
      .single();

    if (prodErr) {
      return NextResponse.json({ error: prodErr.message }, { status: 500 });
    }

    if (image_url) {
      const { error: imgErr } = await sb
        .from("product_images")
        .insert([{ product_id: product.id, image_url, is_primary: true }]);

      if (imgErr) {
        return NextResponse.json({ error: imgErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true, product_id: product.id });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? String(e) }, { status: 500 });
  }
}
