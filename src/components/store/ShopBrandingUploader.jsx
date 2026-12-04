import { useState } from "react";

import { supabase } from "../../services/supabase";
import { getMediaUrl } from "../../services/mediaService";

function ShopBrandingUploader({ shop, onUpdated }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (!file) return;

    if (
      !["image/jpeg", "image/png", "image/webp"]
        .includes(file.type)
    ) {
      setMessage("Utilize JPG, PNG ou WEBP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("O arquivo deve ter no máximo 5 MB.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Entre na sua conta.");
      }

      const extension =
        file.name.split(".").pop()?.toLowerCase();

      const path = [
        user.id,
        shop.id,
        "branding",
        `${crypto.randomUUID()}.${extension}`,
      ].join("/");

      const { error: uploadError } = await supabase
        .storage
        .from("pechinchas-media")
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { error: updateError } = await supabase
        .from("marketplace_shops")
        .update({
          logo_path: path,
          updated_at: new Date().toISOString(),
        })
        .eq("id", shop.id)
        .eq("owner_id", user.id);

      if (updateError) throw updateError;

      setMessage("Logo atualizado!");

      onUpdated?.({
        ...shop,
        logo_path: path,
      });

      setFile(null);
    } catch (error) {
      setMessage(
        error.message || "Não foi possível atualizar o logo."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="pech-shop-branding">
      <h3>Identidade da loja</h3>

      {shop.logo_path && (
        <img
          src={getMediaUrl(shop.logo_path)}
          alt={`Logo de ${shop.name}`}
          width="100"
        />
      )}

      <form onSubmit={handleSubmit}>
        <label>
          Enviar novo logo

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) =>
              setFile(event.target.files?.[0] || null)
            }
          />
        </label>

        {message && (
          <p role="status">{message}</p>
        )}

        <button disabled={loading || !file}>
          {loading ? "Enviando..." : "Atualizar logo"}
        </button>
      </form>
    </section>
  );
}

export default ShopBrandingUploader;