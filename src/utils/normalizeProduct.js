export function normalizeProduct(
  raw,
  getPublicUrl = (path) => path
) {
  const shop =
    raw.shop ||
    raw.marketplace_shops ||
    null;

  const mediaRows =
    raw.media ||
    raw.marketplace_product_media ||
    raw.mediaList ||
    [];

  function resolvePath(path) {
    if (!path) return "";

    if (
      path.startsWith("http://") ||
      path.startsWith("https://") ||
      path.startsWith("/")
    ) {
      return path;
    }

    return getPublicUrl(path);
  }

  const media = mediaRows
    .slice()
    .sort(
      (a, b) =>
        (a.sort_order || 0) -
        (b.sort_order || 0)
    )
    .map((item) => ({
      type: item.media_type || item.type,

      src: resolvePath(
        item.storage_path || item.src
      ),

      alt:
        item.alt_text ||
        item.alt ||
        raw.name,

      poster: resolvePath(
        item.poster_path || item.poster
      ),
    }));

  const imageFromMedia = media.find(
    (item) => item.type === "image"
  )?.src;

  const image = resolvePath(
    raw.image ||
    raw.cover_image_path ||
    raw.external_image_url ||
    raw.image_url ||
    ""
  ) || imageFromMedia || "";

  const price = Number(raw.price || 0);

  const oldPrice = Number(
    raw.compare_at_price ??
    raw.oldPrice ??
    price
  );

  const discount =
    oldPrice > price && oldPrice > 0
      ? Math.round(
          ((oldPrice - price) / oldPrice) * 100
        )
      : 0;

  const publicAddress =
    shop?.show_address
      ? [
          shop.address_line,
          shop.neighborhood,
          shop.city,
          shop.state,
          shop.postal_code,
        ]
          .filter(Boolean)
          .join(", ")
      : null;

  return {
    // Contrato antigo preservado.
    id: Number(raw.id),

    name: raw.name || "",
    description: raw.description || "",

    category: raw.category || "",
    brand: raw.brand || "",

    store: shop?.name || raw.store || "",

    price,
    oldPrice,
    discount,

    rating: Number(raw.rating || 0),
    reviews: Number(raw.reviews || 0),

    freeShipping: Boolean(raw.freeShipping),

    image,

    specifications:
      raw.specifications || {},

    // Galeria do Tutorial 5.
    media,

    // Informações comerciais.
    offerUrl:
      raw.product_url ||
      raw.offerUrl ||
      null,

    condition:
      raw.condition || "new",

    stockStatus:
      raw.stock_status || "available",

    // Informações da loja.
    shop: shop
      ? {
          id: shop.id,
          name: shop.name,
          slug: shop.slug,

          logoUrl: resolvePath(shop.logo_path),

          city: shop.city,
          state: shop.state,

          publicAddress,

          website: shop.website_url,
        }
      : null,

    isNationalShop: Boolean(shop),

    source:
      raw.external_source ||
      raw.source ||
      "supabase",

    updatedAt:
      raw.source_updated_at ||
      raw.updated_at ||
      null,
  };
}