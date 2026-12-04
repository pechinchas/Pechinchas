import { supabase } from "./supabase";

import { getMediaUrl } from "./mediaService";

import { normalizeProduct } from
  "../utils/normalizeProduct";

export async function getCommunityFeed({
  from = 0,
  to = 9,
} = {}) {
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
    .order("created_at", {
      ascending: false,
    })
    .range(from, to);

  if (error) throw error;

  const authorIds = [
    ...new Set(
      (data || []).map((post) => post.author_id)
    ),
  ];

  let profiles = [];

  if (authorIds.length > 0) {
    const { data: profileData, error: profileError } =
      await supabase
        .from("marketplace_public_profiles")
        .select("user_id, display_name, avatar_path")
        .in("user_id", authorIds);

    if (profileError) throw profileError;

    profiles = profileData || [];
  }

  const profileMap = new Map(
    profiles.map((profile) => [
      profile.user_id,
      profile,
    ])
  );

  return (data || []).map((post) => ({
    id: post.id,

    caption: post.caption,

    author:
      profileMap.get(post.author_id)?.display_name ||
      "Usuário",

    authorAvatar: profileMap.get(post.author_id)?.avatar_path
      ? getMediaUrl(
          profileMap.get(post.author_id).avatar_path
        )
      : null,

    store:
      post.shop?.name ||
      post.product?.shop?.name ||
      "Comunidade Pechincha$",

    shop: post.shop,

    productId: post.product_id,

    product: post.product
      ? normalizeProduct(post.product, getMediaUrl)
      : null,

    media: {
      type: post.media_type,
      src: getMediaUrl(post.media_path),
      poster: post.poster_path
        ? getMediaUrl(post.poster_path)
        : null,
    },

    createdAt: post.created_at,
  }));
}