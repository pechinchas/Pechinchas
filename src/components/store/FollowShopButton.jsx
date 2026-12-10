import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, UserCheck, Loader2 } from "lucide-react";

import { supabase } from "../../services/supabase";

function FollowShopButton({ shopId, className = "" }) {
  const navigate = useNavigate();

  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkFollowing() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("marketplace_shop_follows")
        .select("shop_id")
        .eq("user_id", user.id)
        .eq("shop_id", shopId)
        .maybeSingle();

      if (!error) {
        setFollowing(Boolean(data));
      }

      setLoading(false);
    }

    checkFollowing();
  }, [shopId]);

  async function toggleFollow() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      navigate("/entrar");
      return;
    }

    setLoading(true);

    if (following) {
      const { error } = await supabase
        .from("marketplace_shop_follows")
        .delete()
        .eq("user_id", user.id)
        .eq("shop_id", shopId);

      if (!error) setFollowing(false);
    } else {
      const { error } = await supabase
        .from("marketplace_shop_follows")
        .insert({
          user_id: user.id,
          shop_id: shopId,
        });

      if (!error) setFollowing(true);
    }

    setLoading(false);
  }

  return (
    <button
      type="button"
      className={`pech-follow-btn ${following ? "is-following" : ""} ${className}`.trim()}
      onClick={toggleFollow}
      disabled={loading}
      aria-pressed={following}
    >
      {loading ? (
        <>
          <Loader2 size={16} className="pech-follow-spinner" />
          <span>Carregando...</span>
        </>
      ) : following ? (
        <>
          <UserCheck size={16} />
          <span>Seguindo</span>
        </>
      ) : (
        <>
          <UserPlus size={16} />
          <span>Seguir loja</span>
        </>
      )}
    </button>
  );
}

export default FollowShopButton;