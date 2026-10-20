import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ComparatorProvider } from "./context/ComparatorContext";
import { WishlistProvider } from "./context/WishlistContext";
import { FeedProvider } from "./context/FeedContext";
import { AuthProvider, useAuth } from "./context/AuthContext";



import App from "./App.jsx";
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

function UserScopedProviders() {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return <p>Carregando Pechincha$...</p>;
  }

  const accountKey = user?.id ?? "guest";

  return (
    <ComparatorProvider key={accountKey}>
      <WishlistProvider>
        <FeedProvider>
          <App />
        </FeedProvider>
      </WishlistProvider>
    </ComparatorProvider>
  );
}


createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <UserScopedProviders>
          <ComparatorProvider>
            <WishlistProvider>
              <FeedProvider>
                <App />
              </FeedProvider>
            </WishlistProvider>
          </ComparatorProvider>
        </UserScopedProviders>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);