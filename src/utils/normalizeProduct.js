export function normalizeProduct(raw) {
  const price = Number(raw.price || 0);

  const oldPrice = Number(
    raw.oldPrice ?? price
  );

  const calculatedDiscount =
    oldPrice > price && oldPrice > 0
      ? Math.round(
          ((oldPrice - price) / oldPrice) * 100
        )
      : 0;

  return {
    // Campos antigos preservados.
    id: Number(raw.id),

    name: String(raw.name || ""),
    category: String(raw.category || ""),
    brand: String(raw.brand || ""),

    store: String(raw.store || ""),

    price,
    oldPrice,

    discount: calculatedDiscount,

    rating: Number(raw.rating || 0),
    reviews: Number(raw.reviews || 0),

    freeShipping: Boolean(
      raw.freeShipping
    ),

    image: raw.image || "",

    description:
      raw.description || "",

    specifications:
      raw.specifications || {},

    // Novos campos opcionais.
    media: Array.isArray(raw.media)
      ? raw.media
      : [],

    offerUrl: raw.offerUrl || null,

    shop: raw.shop || null,

    condition:
      raw.condition || "new",

    isNationalShop:
      Boolean(raw.isNationalShop),

    source:
      raw.source || "demo",

    updatedAt:
      raw.updatedAt || null,
  };
}
