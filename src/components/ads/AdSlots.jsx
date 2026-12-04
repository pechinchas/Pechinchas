import { useEffect, useState } from "react";

import { supabase } from "../../services/supabase";

import { getMediaUrl } from
  "../../services/mediaService";

function safeHttpsUrl(value) {
  try {
    const url = new URL(value);

    return url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function AdSlot({
  placement = "product",
}) {
  const [campaign, setCampaign] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadCampaign() {
      const now = new Date().toISOString();

      const { data, error } = await supabase
        .from("marketplace_ad_campaigns")
        .select(`
          id,
          title,
          placement,
          creative_path,
          target_url
        `)
        .eq("placement", placement)
        .eq("status", "approved")
        .lte("starts_at", now)
        .gt("ends_at", now)
        .order("created_at", {
          ascending: false,
        })
        .limit(1)
        .maybeSingle();

      if (active && !error) {
        setCampaign(data || null);
      }
    }

    loadCampaign();

    return () => {
      active = false;
    };
  }, [placement]);

  if (!campaign) {
    if (import.meta.env.DEV) {
      return (
        <aside className="pech-ad-slot">
          <span>ESPAÇO PUBLICITÁRIO</span>
          <strong>Campanha ainda não disponível</strong>
        </aside>
      );
    }

    return null;
  }

  const target = safeHttpsUrl(campaign.target_url);

  if (!target) return null;

  return (
    <aside className="pech-ad-slot">
      <span>PUBLICIDADE</span>

      <a
        href={target}
        target="_blank"
        rel="noopener noreferrer sponsored"
      >
        <img
          src={getMediaUrl(campaign.creative_path)}
          alt={campaign.title}
        />

        <strong>{campaign.title}</strong>
      </a>

      <small>Conteúdo patrocinado</small>
    </aside>
  );
}

export default AdSlot;