import { Route, Routes, Navigate } from "react-router-dom";

import OffersFeed from "./pages/OffersFeed";
import SearchResults from "./pages/SearchResults";
import Layout from "./components/layout/Layout";
import Category from "./pages/Category";
import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import Comparator from "./pages/Comparator";
import Wishlist from "./pages/Wishlist";
import AuthPage from "./pages/AuthPage";
import Onboarding from "./pages/Onboarding";
import Profile from "./pages/Profile";
import RequireAuth from "./components/auth/RequireAuth";
import FinanceDashboard from "./pages/FinanceDashboard";
import Notifications from "./pages/Notifications";
import ScrollToTop from "./components/layout/ScrollToTop";
import Stores from "./pages/Stores";
import StoreDetails from "./pages/StoreDetails";
import ShopApplication from "./pages/ShopApplication";
import MerchantDashboard from "./pages/MerchantDashboard";
import ShopProductForm from "./pages/ShopProductForm";
import ShopCatalogImport from "./pages/ShopCatalogImport";
import AdCampaignForm from "./pages/AdCampaignForm";
import ShopFeedPostForm from "./pages/ShopFeedPostForm";

function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        <Route element={<Layout />}>
          <Route path="/entrar" element={<AuthPage />} />

          <Route
            path="/cadastro"
            element={<AuthPage initialMode="signup" />}
          />

          <Route
            path="/interesses"
            element={
              <RequireAuth>
                <Onboarding />
              </RequireAuth>
            }
          />

          <Route
            path="/perfil"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />

          <Route path="/" element={<Home />} />

          <Route
            path="/categoria/:category"
            element={<Category />}
          />

          <Route
            path="/notificacoes"
            element={
              <RequireAuth>
                <Notifications />
              </RequireAuth>
            }
          />

          <Route path="/comparador" element={<Comparator />} />

          <Route path="/financas" element={<FinanceDashboard />} />

          <Route
            path="/lista-de-desejos"
            element={<Wishlist />}
          />

          <Route
            path="/pesquisa"
            element={<SearchResults />}
          />

          <Route path="/feed" element={<OffersFeed />} />

          <Route
            path="/produto/:id"
            element={<ProductDetails />}
          />

          {/* Redirecionamentos de compatibilidade */}
          <Route
            path="/desejos"
            element={
              <Navigate to="/lista-de-desejos" replace />
            }
          />

          <Route
            path="/ofertas"
            element={<Navigate to="/feed" replace />}
          />

          <Route
            path="/lojas"
            element={<Stores />}
          />

          <Route
            path="/lojas/:slug"
            element={<StoreDetails />}
          />

          <Route
            path="/painel-lojista"
            element={
              <RequireAuth>
                <MerchantDashboard />
              </RequireAuth>
            }
          />

          <Route
            path="/painel-lojista/loja/nova"
            element={
              <RequireAuth>
                <ShopApplication />
              </RequireAuth>
            }
          />

          <Route
            path="/painel-lojista/loja/:shopId/produtos/novo"
            element={
              <RequireAuth>
                <ShopProductForm />
              </RequireAuth>
            }
          />

          <Route
            path="/painel-lojista/loja/:shopId/feed/nova"
            element={
              <RequireAuth>
                <ShopFeedPostForm />
              </RequireAuth>
            }
          />

          <Route
            path="/painel-lojista/loja/:shopId/importar"
            element={
              <RequireAuth>
                <ShopCatalogImport />
              </RequireAuth>
            }
          />

          <Route
            path="/painel-lojista/loja/:shopId/anuncios/novo"
            element={
              <RequireAuth>
                <AdCampaignForm />
              </RequireAuth>
            }
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;