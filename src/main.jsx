import "@fontsource/nunito-sans/400.css";
import "@fontsource/nunito-sans/600.css";
import "@fontsource/nunito-sans/700.css";
import "@fontsource/nunito-sans/800.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import RootProviders from "./components/RootProviders";

import "./index.css";
import "./styles/layout.css";
import "./styles/search.css";
import "./styles/home.css";
import "./styles/product.css";
import "./styles/comparator.css";
import "./styles/productCard.css";
import "./styles/wishlist.css";
import "./styles/feed.css";
import "./styles/auth.css";
import "./styles/finance.css";
import "./styles/notifications.css";
import "./styles/integration.css";
import "./styles/marketplace.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <RootProviders />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
