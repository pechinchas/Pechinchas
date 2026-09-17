function ProductSpecifications({ specifications }) {
  return (
    <section className="product-section">
      <h2>Especificações</h2>

      <div className="specifications-list">
        {Object.entries(specifications).map(
          ([label, value]) => (
            <div
              className="specification-row"
              key={label}
            >
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          )
        )}
      </div>
    </section>
  );
}

export default ProductSpecifications;