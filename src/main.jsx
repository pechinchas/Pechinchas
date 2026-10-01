import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import "./index.css";
import "./styles/layout.css";
import "./styles/search.css";
import "./styles/home.css";
import "./styles/product.css";
import "./styles/comparator.css";
import "./styles/productCard.css";
import { ComparatorProvider } from "./context/ComparatorContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ComparatorProvider>
        <App />
      </ComparatorProvider>
    </BrowserRouter>
  </StrictMode>
);