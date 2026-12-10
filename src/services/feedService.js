import { supabase } from "./supabase";
import { getMediaUrl } from "./mediaService";
import { normalizeProduct } from "../utils/normalizeProduct";

export async function getCommunityFeed({ from = 0, to = 9 } = {}) {
  const { data, error } = await supabase
    .from("marketplace_feed_posts")
    .select(`
      id,
      author_id,
      shop_id,
      product_id,
      caption,
      media_type,
      media_path,
      poster_path,
      created_at,
      shop:marketplace_shops(
        id,
        name,
        slug,
        logo_path,
        city,
        state
      ),
      product:marketplace_products(
        *,
        shop:marketplace_shops(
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
          website_url
        ),
        media:marketplace_product_media(
          id,
          media_type,
          storage_path,
          poster_path,
          alt_text,
          sort_order
        )
      )
    `)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw error;

  const authorIds = [
    ...new Set((data || []).map((post) => post.author_id).filter(Boolean)),
  ];

  let profiles = [];

  if (authorIds.length > 0) {
    const { data: profileData, error: profileError } = await supabase
      .from("marketplace_public_profiles")
      .select("user_id, display_name, avatar_path")
      .in("user_id", authorIds);

    if (profileError) throw profileError;
    profiles = profileData || [];
  }

  const profileMap = new Map(
    profiles.map((profile) => [profile.user_id, profile])
  );

  return (data || []).map((post) => {
    const profile = profileMap.get(post.author_id);
    const product = post.product
      ? normalizeProduct(post.product, getMediaUrl)
      : null;
    const createdAt = post.created_at;

    return {
      id: post.id,
      caption: post.caption || "",
      author: profile?.display_name || "Usuário",
      authorAvatar: profile?.avatar_path
        ? getMediaUrl(profile.avatar_path)
        : null,
      store: post.shop?.name || post.product?.shop?.name || "Comunidade Pechincha$",
      storeUsername: post.shop?.slug
        ? `@${post.shop.slug}`
        : "Loja oficial",
      shop: post.shop || post.product?.shop || null,
      productId: post.product_id,
      product,
      mediaType: post.media_type,
      media: getMediaUrl(post.media_path),
      poster: post.poster_path
        ? getMediaUrl(post.poster_path)
        : product?.image || null,
      createdAt,
      publishedAt: createdAt
        ? new Date(createdAt).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "short",
          })
        : "",
      // O schema atual ainda não armazena métricas de curtidas/visualizações.
      likes: 0,
      views: 0,
      sponsored: false,
    };
  });
}
