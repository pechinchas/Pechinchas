import { supabase } from "../services/supabase";

import { normalizeProduct } from
  "../utils/normalizeProduct";

import { getMediaUrl } from
  "./mediaService";

export async function getCatalogProducts() {
  const { data, error } = await supabase
    .from("marketplace_products")
    .select(`
      *,
      shop:marketplace_shops!inner(
        id,
        name,
        slug,
        logo_path,
        city,
        state,
        address_line,
        neighborhood,
        postal_code,
        show_address,
        website_url,
        status
      ),
      media:marketplace_product_media(
        id,
        media_type,
        storage_path,
        poster_path,
        alt_text,
        sort_order
      )
    `)
    .eq("status", "approved")
    .eq("shop.status", "approved")
    .order("created_at", {
      ascending: false,
    });

  if (error) throw error;

  return (data || []).map((item) =>
    normalizeProduct(item, getMediaUrl)
  );
}

export async function getCatalogProductById(id) {
  const numericId = Number(id);

  if (!Number.isInteger(numericId)) {
    return null;
  }

  const { data, error } = await supabase
    .from("marketplace_products")
    .select(`
      *,
      shop:marketplace_shops!inner(
        id,
        name,
        slug,
        logo_path,
        city,
        state,
        address_line,
        neighborhood,
        postal_code,
        show_address,
        website_url,
        status
      ),
      media:marketplace_product_media(
        id,
        media_type,
        storage_path,
        poster_path,
        alt_text,
        sort_order
      )
    `)
    .eq("id", numericId)
    .eq("status", "approved")
    .eq("shop.status", "approved")
    .maybeSingle();

  if (error) throw error;

  if (!data) return null;

  return normalizeProduct(data, getMediaUrl);
}