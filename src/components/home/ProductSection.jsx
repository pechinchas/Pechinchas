import ProductCard from "../ui/ProductCard";

function ProductSection({ title, products }) {
  return (
    <section className="home-section">
      <div className="section-heading">
        <h2>{title}</h2>
      </div>

      <div className="product-grid pech-product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </section>
  );
}

export default ProductSection;