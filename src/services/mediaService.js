import { supabase } from "../services/supabase";

const BUCKET = "pechinchas-media";

export async function uploadShopMedia({
  userId,
  shopId,
  productId,
  file,
}) {
  const extension =
    file.name.split(".").pop()?.toLowerCase() || "bin";

  const path = [
    userId,
    shopId,
    productId,
    `${crypto.randomUUID()}.${extension}`,
  ].join("/");

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  return data.path;
}

export function getMediaUrl(path) {
  if (!path) return "";

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(path);

  return data.publicUrl;
}