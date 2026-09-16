import AdBanner from "../components/home/AdBanner";
import CompareBanner from "../components/home/CompareBanner";
import FeaturedStores from "../components/home/FeaturedStores";
import HeroBanner from "../components/home/HeroBanner";
import ProductSection from "../components/home/ProductSection";
import QuickActions from "../components/home/QuickActions";
import { products } from "../data/products";

function Home() {
  const dailyOffers = products.slice(0, 4);

  const trendingOffers = [...products]
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 4);

  return (
    <main className="home-page">
      <HeroBanner />

      <QuickActions />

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