import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { supabase } from "../services/supabase";

function AdCampaignForm() {
  const { shopId } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [placement, setPlacement] = useState("home");

  const [targetUrl, setTargetUrl] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    let uploadedPath = null;

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Entre na sua conta.");
      }

      const destination = new URL(targetUrl);

      if (destination.protocol !== "https:") {
        throw new Error(
          "O link da campanha deve utilizar HTTPS."
        );
      }

      if (!file || !file.type.startsWith("image/")) {
        throw new Error("Selecione uma imagem.");
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error("A imagem deve ter até 5 MB.");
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
        throw new Error("Loja não aprovada.");
      }

      const startsAt = new Date(startDate);
      const endsAt = new Date(endDate);

      if (
        !Number.isFinite(startsAt.getTime()) ||
        !Number.isFinite(endsAt.getTime()) ||
        endsAt <= startsAt
      ) {
        throw new Error(
          "Informe um período válido para a campanha."
        );
      }

      const extension =
        file.name.split(".").pop()?.toLowerCase();

      uploadedPath = [
        user.id,
        shop.id,
        "campaigns",
        `${crypto.randomUUID()}.${extension}`,
      ].join("/");

      const { error: uploadError } = await supabase
        .storage
        .from("pechinchas-media")
        .upload(uploadedPath, file, {
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { error } = await supabase
        .from("marketplace_ad_campaigns")
        .insert({
          owner_id: user.id,
          shop_id: shop.id,
          title,
          placement,
          creative_path: uploadedPath,
          target_url: destination.toString(),
          starts_at: startsAt.toISOString(),
          ends_at: endsAt.toISOString(),
        });

      if (error) throw error;

      navigate("/painel-lojista", {
        state: {
          message: "Campanha enviada para aprovação.",
        },
      });
    } catch (error) {
      if (uploadedPath) {
        await supabase.storage
          .from("pechinchas-media")
          .remove([uploadedPath]);
      }

      setMessage(
        error.message ||
        "Não foi possível cadastrar a campanha."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Criar campanha publicitária</h1>

      <form onSubmit={handleSubmit}>
        <label>
          Nome da campanha

          <input
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            required
          />
        </label>

        <label>
          Local de exibição

          <select
            value={placement}
            onChange={(event) =>
              setPlacement(event.target.value)
            }
          >
            <option value="home">Home</option>
            <option value="search">Pesquisa</option>
            <option value="product">Produto</option>
            <option value="feed">Feed</option>
          </select>
        </label>

        <label>
          Link de destino

          <input
            type="url"
            value={targetUrl}
            onChange={(event) =>
              setTargetUrl(event.target.value)
            }
            required
          />
        </label>

        <label>
          Imagem da campanha

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) =>
              setFile(event.target.files?.[0] || null)
            }
            required
          />
        </label>

        <label>
          Início

          <input
            type="datetime-local"
            value={startDate}
            onChange={(event) =>
              setStartDate(event.target.value)
            }
            required
          />
        </label>

        <label>
          Encerramento

          <input
            type="datetime-local"
            value={endDate}
            onChange={(event) =>
              setEndDate(event.target.value)
            }
            required
          />
        </label>

        {message && (
          <p role="alert">{message}</p>
        )}

        <button disabled={loading}>
          {loading
            ? "Enviando..."
            : "Enviar campanha"}
        </button>
      </form>
    </main>
  );
}

export default AdCampaignForm;