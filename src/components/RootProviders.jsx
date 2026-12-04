import { useAuth } from "../context/useAuth";

import { ComparatorProvider } from "../context/ComparatorContext";
import { WishlistProvider } from "../context/WishlistContext";
import { FeedProvider } from "../context/FeedContext";
import { FinanceProvider } from "../context/FinanceContext";
import { CatalogProvider } from "../context/CatalogContext";
import { NotificationProvider } from "../context/NotificationContext";

import NotificationEngine from "./notifications/NotificationEngine";

import App from "../App.jsx";

function AccountProviders() {
  return (
    <NotificationProvider>
      <ComparatorProvider>
        <WishlistProvider>
          <FeedProvider>
            <FinanceProvider>
              <NotificationEngine />
              <App />
            </FinanceProvider>
          </FeedProvider>
        </WishlistProvider>
      </ComparatorProvider>
    </NotificationProvider>
  );
}

export default function RootProviders() {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return <p>Carregando Pechincha$...</p>;
  }

  const accountKey = user?.id ?? "guest";

  return (
    <CatalogProvider>
      <AccountProviders key={accountKey} />
    </CatalogProvider>
  );
}