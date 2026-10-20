import { preferenceCategories } from
  "../data/preferenceCategories";

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function getPreferenceScore(product, profile) {
  if (!profile?.onboarding_complete) {
    return 0;
  }

  let score = 0;

  const productCategory =
    normalizeText(product.category);

  const productText = normalizeText(`
    ${product.name}
    ${product.category}
    ${product.description || ""}
  `);

  for (const category of preferenceCategories) {
    const categorySelected =
      profile.categories?.includes(category.slug);

    if (!categorySelected) {
      continue;
    }

    if (
      productCategory ===
      normalizeText(category.name)
    ) {
      score += 10;
    }

    // Informática pode ser relacionada a Eletrônicos.

    if (
      category.slug === "eletronicos" &&
      productCategory === "informatica"
    ) {
      score += 6;
    }

    for (const topic of category.topics) {
      const topicSelected =
        profile.topics?.includes(topic.id);

      if (!topicSelected) {
        continue;
      }

      const matchesKeyword =
        topic.keywords.some((keyword) =>
          productText.includes(normalizeText(keyword))
        );

      if (matchesKeyword) {
        score += 5;
      }
    }
  }

  return score;
}

export function rankProducts(products, profile) {
  return products
    .map((product, index) => ({
      product,
      index,
      score: getPreferenceScore(product, profile),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.index - b.index
    )
    .map((item) => item.product);
}

export function rankFeedPosts(posts, profile) {
  return posts
    .map((post, index) => ({
      post,
      index,
      score: getPreferenceScore(
        post.product,
        profile
      ),
    }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.index - b.index
    )
    .map((item) => item.post);
}