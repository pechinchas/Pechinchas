import { useState } from "react";
import { useParams } from "react-router-dom";

import { supabase } from "../services/supabase";

function isValidHttpsUrl(value) {
  if (!value) return true;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function ShopCatalogImport() {
  const { shopId } = useParams();

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (!file) {
      setMessage("Selecione um arquivo JSON.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Faça login para continuar.");
      }

      const { data: shop, error: shopError } =
        await supabase
          .from("marketplace_shops")
          .select("id")
          .eq("id", shopId)
          .eq("owner_id", user.id)
          .eq("status", "approved")
          .single();

      if (shopError || !shop) {
        throw new Error(
          "Loja não encontrada ou não aprovada."
        );
      }

      const text = await file.text();
      const items = JSON.parse(text);

      if (!Array.isArray(items) || items.length === 0) {
        throw new Error(
          "O arquivo deve conter uma lista de produtos."
        );
      }

      if (items.length > 100) {
        throw new Error(
          "Importe no máximo 100 produtos por arquivo."
        );
      }

      const externalIds = items.map(
        (item) => String(item.external_id || "").trim()
      );

      if (
        externalIds.some((id) => !id) ||
        new Set(externalIds).size !== externalIds.length
      ) {
        throw new Error(
          "Cada produto precisa ter um ID externo único."
        );
      }

      const rows = items.map((item) => {
        const price = Number(item.price);

        const oldPrice = item.old_price == null
          ? null
          : Number(item.old_price);

        if (
          !item.name?.trim() ||
          !item.category?.trim() ||
          !Number.isFinite(price) ||
          price <= 0
        ) {
          throw new Error(
            `Produto com dados inválidos: ${item.name || "sem nome"}`
          );
        }

        if (
          oldPrice !== null &&
          (
            !Number.isFinite(oldPrice) ||
            oldPrice < price
          )
        ) {
          throw new Error(
            `Preço anterior inválido: ${item.name}`
          );
        }

        if (
          !isValidHttpsUrl(item.image_url) ||
          !isValidHttpsUrl(item.product_url)
        ) {
          throw new Error(
            `Use endereços HTTPS no produto ${item.name}.`
          );
        }

        const validConditions = [
          "new",
          "used",
          "semi_new",
          "refurbished",
        ];

        const validStock = [
          "available",
          "out_of_stock",
          "consult_shop",
        ];

        const sourceDate = item.updated_at
          ? new Date(item.updated_at)
          : null;

        const sourceUpdatedAt =
          sourceDate &&
          Number.isFinite(sourceDate.getTime())
            ? sourceDate.toISOString()
            : null;

        return {
          shop_id: shop.id,

          name: item.name.trim(),
          description: item.description || "",

          category: item.category.trim(),
          brand: item.brand || "",

          condition: validConditions.includes(item.condition)
            ? item.condition
            : "new",

          price,
          compare_at_price: oldPrice,

          external_image_url: item.image_url || null,
          product_url: item.product_url || null,

          external_source: "catalogo-da-loja",
          external_item_id: String(item.external_id),

          source_updated_at: sourceUpdatedAt,

          stock_status: validStock.includes(item.stock_status)
            ? item.stock_status
            : "consult_shop",
        };
      });

      const { data: existing } = await supabase
        .from("marketplace_products")
        .select("external_item_id")
        .eq("shop_id", shop.id)
        .eq("external_source", "catalogo-da-loja")
        .in("external_item_id", externalIds);

      const existingIds = new Set(
        (existing || []).map(
          (item) => item.external_item_id
        )
      );

      const newRows = rows.filter(
        (item) =>
          !existingIds.has(item.external_item_id)
      );

      if (newRows.length === 0) {
        setMessage(
          "Todos os produtos do arquivo já foram importados."
        );
        return;
      }

      const { error } = await supabase
        .from("marketplace_products")
        .insert(newRows);

      if (error) throw error;

      setMessage(
        `${newRows.length} produto(s) enviados para aprovação.`
      );
    } catch (error) {
      setMessage(
        error.message ||
        "Não foi possível importar o catálogo."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Importar catálogo da loja</h1>

      <p>
        Envie um arquivo JSON com os produtos
        fornecidos pela sua loja.
      </p>

      <form onSubmit={handleSubmit}>
        <label>
          Arquivo JSON

          <input
            type="file"
            accept=".json,application/json"
            onChange={(event) =>
              setFile(event.target.files?.[0] || null)
            }
          />
        </label>

        {message && (
          <p role="status">{message}</p>
        )}

        <button disabled={loading}>
          {loading
            ? "Importando..."
            : "Importar produtos"}
        </button>
      </form>
    </main>
  );
}

export default ShopCatalogImport;