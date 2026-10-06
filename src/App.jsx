import { Route, Routes } from "react-router-dom";

import SearchResults from "./pages/SearchResults";
import Layout from "./components/layout/Layout";
import Category from "./pages/Category";
import ComingSoon from "./pages/ComingSoon";
import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import Comparator from "./pages/Comparator";
import Wishlist from "./pages/Wishlist";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />

        <Route
          path="/categoria/:category"
          element={<Category />}
        />

        <Route
          path="/notificacoes"
          element={<ComingSoon title="Notificações" />}
        />

        <Route
          path="/comparador"
          element={<Comparator />}
        />

        <Route
          path="/financas"
          element={<ComingSoon title="Controle Financeiro" />}
        />

        <Route
  path="/lista-de-desejos"
  element={<Wishlist />}
/>

        <Route
          path="/perfil"
          element={<ComingSoon title="Perfil" />}
        />

        <Route
          path="/pesquisa"
          element={<SearchResults />}
        />
             
        <Route
          path="/feed"
          element={<ComingSoon title="Feed de Ofertas" />}
        />

        <Route
          path="/produto/:id"
          element={<ProductDetails />}
        />
      </Route>
    </Routes>
  );
}

export default App;