
import AdBanner from "../components/home/AdBanner";
import CompareBanner from "../components/home/CompareBanner";
import FeaturedStores from "../components/home/FeaturedStores";
import HeroBanner from "../components/home/HeroBanner";
import ProductSection from "../components/home/ProductSection";
import QuickActions from "../components/home/QuickActions";
import { products } from "../data/products";
import { useAuth } from "../context/AuthContext";
import { rankProducts } from "../utils/recommendations";

function Home() {
  const { profile } = useAuth();

  const recommendedProducts = rankProducts(products, profile).slice(0, 4);

  const dailyOffers = products.slice(0, 4);

  const trendingOffers = [...products]
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 4);

  return (
    <main className="home-page">
      <HeroBanner />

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
