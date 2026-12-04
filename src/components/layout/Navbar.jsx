import { useAuth } from "../../context/useAuth";
import { useNavigate } from "react-router-dom";
import { useWishlist } from "../../context/useWishlist";
import { useNotifications } from
  "../../context/NotificationContext";

import {
  Bell,
  Heart,
  Tags,
  Scale,
  User,
  WalletCards,
} from "lucide-react";

import SearchBar from "../ui/SearchBar";
import { categories } from "../../data/categories";
import logo from "../../assets/images/logo.png";
import { useComparator } from "../../context/ComparatorContext";

function Navbar() {
  const navigate = useNavigate();

  const { unreadCount } = useNotifications();

  const { user, profile } = useAuth();

  const { wishlistItems } = useWishlist();

  const { selectedProducts } = useComparator();

  return (
    <header className="site-header">
      <div className="header-main">
        <button
          className="logo"
          onClick={() => navigate("/")}
          type="button"
          aria-label="Ir para a página inicial"
        >
          <img src={logo} alt="" />
          <span>Pechincha$</span>
        </button>

        <SearchBar />

        <nav
          className="header-actions"
          aria-label="Acessos rápidos"
        >
          <button
            type="button"
            className="notification-nav-button"
            onClick={() =>
              navigate("/notificacoes")
            }
          >
            <Bell size={20} />

            <span>Notificações</span>

            {unreadCount > 0 && (
              <strong className="notification-counter">
                {unreadCount > 99
                  ? "99+"
                  : unreadCount}
              </strong>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate("/feed")}
          >
            <Tags size={20} />
            <span>Ofertas</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/comparador")}
          >
            <Scale size={20} />
            <span>
              Comparar
              {selectedProducts.length > 0 &&
                ` (${selectedProducts.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/financas")}
          >
            <WalletCards size={20} />
            <span>Finanças</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/lista-de-desejos")}
          >
            <Heart size={20} />
            <span>
              Lista de Desejos
              {wishlistItems.length > 0 &&
                ` (${wishlistItems.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              navigate(user ? "/perfil" : "/entrar")
            }
          >
            <User size={20} />
            <span>
              {user
                ? profile?.display_name?.split(" ")[0] || "Perfil"
                : "Entrar"}
            </span>
          </button>
        </nav>
      </div>

      <nav
        className="category-nav"
        aria-label="Categorias"
      >
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() =>
              navigate(`/categoria/${category.slug}`)
            }
          >
            {category.name}
          </button>
        ))}

        {/* Acesso às lojas brasileiras */}
        <button
          type="button"
          onClick={() => navigate("/lojas")}
        >
          Lojas brasileiras
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
