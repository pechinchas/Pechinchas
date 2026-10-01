const fixedAttributes = [
  {
    key: "price",
    label: "Preço",
  },
  {
    key: "discount",
    label: "Desconto",
  },
  {
    key: "rating",
    label: "Avaliação",
  },
  {
    key: "store",
    label: "Loja",
  },
  {
    key: "shipping",
    label: "Frete grátis",
  },
];

function AttributeSelector({
  selectedProducts,
  selectedAttributes,
  setSelectedAttributes,
}) {
  const specificationNames = [
    ...new Set(
      selectedProducts.flatMap((product) =>
        Object.keys(product.specifications || {})
      )
    ),
  ];

  const attributes = [
    ...fixedAttributes,
    ...specificationNames.map((name) => ({
      key: `spec:${name}`,
      label: name,
    })),
  ];

  function toggleAttribute(key) {
    setSelectedAttributes((current) => {
      if (current.includes(key)) {
        return current.filter(
          (attribute) => attribute !== key
        );
      }

      return [...current, key];
    });
  }

  return (
    <section className="attribute-selector">
      <div>
        <h2>O que você quer comparar?</h2>

        <p>
          Marque os atributos que devem aparecer na tabela.
        </p>
      </div>

      <div className="attribute-options">
        {attributes.map((attribute) => (
          <label key={attribute.key}>
            <input
              type="checkbox"
              checked={selectedAttributes.includes(
                attribute.key
              )}
              onChange={() =>
                toggleAttribute(attribute.key)
              }
            />

            {attribute.label}
          </label>
        ))}
      </div>
    </section>
  );
}

export default AttributeSelector;