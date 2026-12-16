import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useCatering } from "../context/CateringContext";
import { mapSubscription } from "../lib/mappers";

export const PAGE_SIZE = 20;

// Buang karakter yang merusak sintaks filter PostgREST
const clean = (s) => s.replace(/[,()%*\\]/g, " ").trim();

// Mengambil langganan (beserta 28 pengantarannya) per halaman, untuk panel admin.
// status: "semua" | "aktif" | "selesai"; search: nama pelanggan / paket / alamat.
export function usePagedSubscriptions({ page, status = "semua", search = "" }) {
  const { dataVersion } = useCatering();
  const [result, setResult] = useState({ key: null, rows: [], total: 0, error: "" });

  const q = clean(search);
  const key = `${page}|${status}|${q}|${dataVersion}`;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      let query = supabase
        .from("subscriptions")
        .select("*, profiles(name), deliveries(*)", { count: "exact" });

      if (status !== "semua") query = query.eq("status", status);

      if (q) {
        const { data: found } = await supabase
          .from("profiles")
          .select("id")
          .ilike("name", `%${q}%`)
          .limit(100);
        const ids = (found || []).map((p) => p.id);
        const parts = [`pkg_name.ilike.%${q}%`, `address.ilike.%${q}%`];
        if (ids.length > 0) parts.push(`user_id.in.(${ids.join(",")})`);
        query = query.or(parts.join(","));
      }

      const from = page * PAGE_SIZE;
      const { data, count, error } = await query
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .order("delivery_date", { referencedTable: "deliveries", ascending: true })
        .range(from, from + PAGE_SIZE - 1);

      if (cancelled) return;
      setResult({
        key,
        rows: (data || []).map(mapSubscription),
        total: count ?? 0,
        error: error ? error.message : "",
      });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [key, page, status, q]);

  return {
    rows: result.rows,
    total: result.total,
    error: result.error,
    loading: result.key !== key,
  };
}