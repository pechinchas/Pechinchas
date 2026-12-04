import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { supabase } from "../services/supabase";
import { uploadShopMedia } from "../services/mediaService";

function ShopProductForm() {
  const { shopId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    brand: "",
    condition: "new",
    price: "",
    compare_at_price: "",
    product_url: "",
    stock_status: "available",
    specifications: "",
  });

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleFiles(event) {
    const selected = Array.from(event.target.files || []);

    const valid = selected.filter((file) => {
      const isImage = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type);

      const isVideo = [
        "video/mp4",
        "video/webm",
      ].includes(file.type);

      const maxSize = isVideo
        ? 25 * 1024 * 1024
        : 5 * 1024 * 1024;

      return (
        (isImage || isVideo) &&
        file.size <= maxSize
      );
    });

    if (valid.length !== selected.length) {
      setMessage(
        "Alguns arquivos foram rejeitados. " +
        "Use imagens de até 5 MB e vídeos MP4/WebM de até 25 MB."
      );
    } else {
      setMessage("");
    }

    setFiles(valid);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    let createdProduct = null;
    const uploadedPaths = [];

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Faça login para continuar.");
      }

      const price = Number(form.price);

      const compareAtPrice =
        form.compare_at_price
          ? Number(form.compare_at_price)
          : null;

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Informe um preço válido.");
      }

      if (
        compareAtPrice !== null &&
        compareAtPrice < price
      ) {
        throw new Error(
          "O preço anterior deve ser maior ou igual ao preço atual."
        );
      }

      const hasCoverImage = files.some(
        (file) => file.type.startsWith("image/")
      );

      if (!hasCoverImage) {
        throw new Error(
          "Adicione pelo menos uma imagem para representar o produto."
        );
      }

      const {
        data: shop,
        error: shopError,
      } = await supabase
        .from("marketplace_shops")
        .select("id")
        .eq("id", shopId)
        .eq("owner_id", user.id)
        .eq("status", "approved")
        .single();

      if (shopError || !shop) {
        throw new Error(
          "Loja não encontrada ou ainda não aprovada."
        );
      }

      const specifications = form.specifications
        ? JSON.parse(form.specifications)
        : {};

      const { data: product, error: productError } =
        await supabase
          .from("marketplace_products")
          .insert({
            shop_id: shop.id,
            name: form.name.trim(),
            description: form.description,
            category: form.category.trim(),
            brand: form.brand.trim(),
            condition: form.condition,
            price,
            compare_at_price: compareAtPrice,
            product_url: form.product_url || null,
            stock_status: form.stock_status,
            specifications,
          })
          .select("id")
          .single();

      if (productError) throw productError;

      createdProduct = product;

      const mediaRows = [];

      for (let index = 0; index < files.length; index++) {
        const file = files[index];

        const path = await uploadShopMedia({
          userId: user.id,
          shopId: shop.id,
          productId: product.id,
          file,
        });

        uploadedPaths.push(path);

        mediaRows.push({
          product_id: product.id,
          media_type: file.type.startsWith("video/")
            ? "video"
            : "image",
          storage_path: path,
          alt_text: form.name,
          sort_order: index,
        });
      }

      if (mediaRows.length > 0) {
        const cover = mediaRows.find(
          (item) => item.media_type === "image"
        );

        mediaRows.forEach((item) => {
          if (item.media_type === "video") {
            item.poster_path = cover?.storage_path || null;
          }
        });

        const { error: mediaError } = await supabase
          .from("marketplace_product_media")
          .insert(mediaRows);

        if (mediaError) throw mediaError;

        if (cover) {
          const { error: updateError } = await supabase
            .from("marketplace_products")
            .update({
              cover_image_path: cover.storage_path,
            })
            .eq("id", product.id);

          if (updateError) throw updateError;
        }
      }

      setMessage(
        "Produto enviado para análise com sucesso!"
      );

      navigate("/painel-lojista", {
        state: {
          message: "Produto enviado para aprovação.",
        },
      });
    } catch (error) {
      if (uploadedPaths.length > 0) {
        await supabase.storage
          .from("pechinchas-media")
          .remove(uploadedPaths);
      }

      if (createdProduct) {
        await supabase
          .from("marketplace_products")
          .delete()
          .eq("id", createdProduct.id);
      }

      setMessage(
        error.message ||
        "Não foi possível cadastrar o produto."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="pech-product-form">
      <h1>Cadastrar produto</h1>

      <form onSubmit={handleSubmit}>
        <label>
          Nome do produto
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Descrição
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
          />
        </label>

        <label>
          Categoria
          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Marca
          <input
            name="brand"
            value={form.brand}
            onChange={handleChange}
          />
        </label>

        <label>
          Condição
          <select
            name="condition"
            value={form.condition}
            onChange={handleChange}
          >
            <option value="new">Novo</option>
            <option value="used">Usado</option>
            <option value="semi_new">Seminovo</option>
            <option value="refurbished">Recondicionado</option>
          </select>
        </label>

        <label>
          Preço atual (R$)
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            required
          />
        </label>

        <label>
          Preço anterior (R$)
          <input
            type="number"
            name="compare_at_price"
            value={form.compare_at_price}
            onChange={handleChange}
            min="0"
            step="0.01"
          />
        </label>

        <label>
          Link externo de compra
          <input
            type="url"
            name="product_url"
            value={form.product_url}
            onChange={handleChange}
            placeholder="https://..."
          />
        </label>

        <label>
          Estoque
          <select
            name="stock_status"
            value={form.stock_status}
            onChange={handleChange}
          >
            <option value="available">
              Disponível
            </option>

            <option value="out_of_stock">
              Esgotado
            </option>

            <option value="consult_shop">
              Consultar loja
            </option>
          </select>
        </label>

        <label>
          Especificações em JSON
          <textarea
            name="specifications"
            value={form.specifications}
            onChange={handleChange}
            placeholder='{"Cor":"Preto","Material":"Algodão"}'
          />
        </label>

        <label>
          Fotos e vídeos
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            multiple
            onChange={handleFiles}
          />
        </label>

        <p>
          Adicione pelo menos uma imagem para representar
          o produto nos cards. Os vídeos serão utilizados
          na galeria de detalhes.
        </p>

        {message && (
          <p role="alert">{message}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? "Enviando produto..."
            : "Cadastrar produto"}
        </button>
      </form>
    </main>
  );
}

export default ShopProductForm;