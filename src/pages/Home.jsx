import AdBanner from "../components/home/AdBanner";
import CompareBanner from "../components/home/CompareBanner";
import FeaturedStores from "../components/home/FeaturedStores";
import ProductSection from "../components/home/ProductSection";
import QuickActions from "../components/home/QuickActions";
import HomeCarousel from "../components/home/HomeCarousel";

import { useCatalog } from "../context/CatalogContext";
import { useAuth } from "../context/useAuth";
import { rankProducts } from "../utils/recommendations";

function Home() {
  const { profile } = useAuth();
  const { products, loading } = useCatalog();

  if (loading) {
    return (
      <main className="home-page">
        <p>Carregando ofertas...</p>
      </main>
    );
  }

  const recommendedProducts = rankProducts(products, profile).slice(0, 4);

  const dailyOffers = products.slice(0, 4);

  const trendingOffers = [...products]
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 4);

  return (
    <main className="home-page">
      <HomeCarousel />

      <QuickActions />

      {profile?.onboarding_complete && (
        <ProductSection
          title="Recomendados para você"
          products={recommendedProducts}
        />
      )}

      <ProductSection
        title="Ofertas do dia"
        products={dailyOffers}
      />

      <AdBanner />

      <FeaturedStores />

      <ProductSection
        title="Ofertas em alta"
        products={trendingOffers}
      />

      <CompareBanner />
    </main>
  );
}

export default Home;
