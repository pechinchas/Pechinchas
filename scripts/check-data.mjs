import { existsSync } from "node:fs";
import { join } from "node:path";

import { products } from
  "../src/data/products.js";

import { feedPosts } from
  "../src/data/feedPosts.js";

let errors = 0;
let warnings = 0;

function reportError(message) {
  console.error(`ERRO: ${message}`);
  errors += 1;
}

function reportWarning(message) {
  console.warn(`AVISO: ${message}`);
  warnings += 1;
}

const ids = new Set();

for (const product of products) {
  if (!Number.isInteger(product.id)) {
    reportError(
      `ID inválido no produto ${product.name}`
    );
  }

  if (ids.has(product.id)) {
    reportError(
      `ID duplicado: ${product.id}`
    );
  }

  ids.add(product.id);

  if (!product.name?.trim()) {
    reportError(
      `Produto ${product.id} sem nome`
    );
  }

  if (
    !Number.isFinite(product.price) ||
    product.price <= 0
  ) {
    reportError(
      `Preço inválido: ${product.id}`
    );
  }

  if (!product.category?.trim()) {
    reportWarning(
      `Produto ${product.id} sem categoria`
    );
  }

  const media = [
    product.image,
    ...(product.media || []).map(
      (item) => item.src
    ),
  ].filter(Boolean);

  for (const src of media) {
    if (
      typeof src === "string" &&
      src.startsWith("/") &&
      !src.startsWith("//")
    ) {
      const localPath = join(
        process.cwd(),
        "public",
        src.slice(1)
      );

      if (!existsSync(localPath)) {
        reportWarning(
          `Arquivo de mídia ausente: ${src}`
        );
      }
    }
  }

  if (
    product.oldPrice > product.price
  ) {
    const calculated = Math.round(
      (
        (product.oldPrice - product.price) /
        product.oldPrice
      ) * 100
    );

    if (
      Math.abs(
        calculated - product.discount
      ) > 1
    ) {
      reportWarning(
        `Desconto inconsistente: produto ${product.id}`
      );
    }
  }
}

for (const post of feedPosts) {
  const product = products.find(
    (item) => item.id === post.productId
  );

  if (!product) {
    reportError(
      `Post ${post.id} aponta para produto inexistente: ${post.productId}`
    );
    continue;
  }

  if (
    post.store &&
    post.store !== product.store
  ) {
    reportWarning(
      `Post ${post.id} e produto ${product.id} possuem lojas diferentes`
    );
  }
}

console.log("\nVerificação concluída.");

console.log(`${errors} erro(s).`);
console.log(`${warnings} aviso(s).`);

if (errors > 0) {
  process.exitCode = 1;
}