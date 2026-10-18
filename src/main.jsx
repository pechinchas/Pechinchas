import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ComparatorProvider } from "./context/ComparatorContext";
import { WishlistProvider } from "./context/WishlistContext";
import { FeedProvider } from "./context/FeedContext";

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


createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ComparatorProvider>
        <WishlistProvider>
          <FeedProvider>
            <App />
          </FeedProvider>
        </WishlistProvider>
      </ComparatorProvider>
    </BrowserRouter>
  </StrictMode>
  );