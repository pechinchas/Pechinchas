import { ComparatorProvider } from "../context/ComparatorContext";
import { WishlistProvider } from "../context/WishlistContext";
import { FeedProvider } from "../context/FeedContext";
import { FinanceProvider } from "../context/FinanceContext";
import App from "../App.jsx";

export default function RootProviders() {
  return (
    <ComparatorProvider>
      <WishlistProvider>
        <FeedProvider>
          <FinanceProvider>
            <App />
          </FinanceProvider>
        </FeedProvider>
      </WishlistProvider>
    </ComparatorProvider>
  );
}