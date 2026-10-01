import { formatCurrency } from "../../utils/formatCurrency";

function getAttributeValue(product, attribute) {
  if (attribute === "price") {
    return formatCurrency(product.price);
  }

  if (attribute === "discount") {
    return `${product.discount}%`;
  }

  if (attribute === "rating") {
    return `${product.rating}/5`;
  }

  if (attribute === "store") {
    return product.store;
  }

  if (attribute === "shipping") {
    return product.freeShipping
      ? "Frete grátis"
      : "Frete não incluso";
  }

  if (attribute.startsWith("spec:")) {
    const specificationName =
      attribute.replace("spec:", "");

    return (
      product.specifications?.[
        specificationName
      ] || "Não informado"
    );
  }

  return "Não informado";
}

const attributeLabels = {
  price: "Preço",
  discount: "Desconto",
  rating: "Avaliação",
  store: "Loja",
  shipping: "Entrega",
};

function ComparisonTable({
  products,
  selectedAttributes,
}) {
  if (selectedAttributes.length === 0) {
    return (
      <div className="empty-attributes">
        <p>
          Selecione pelo menos um atributo para comparar.
        </p>
      </div>
    );
  }

  return (
    <div className="comparison-table-wrapper">
      <table className="comparison-table">
        <tbody>
          {selectedAttributes.map((attribute) => {
            const values = products.map((product) =>
              getAttributeValue(product, attribute)
            );

            const hasDifference =
              new Set(values).size > 1;

            const label = attribute.startsWith("spec:")
              ? attribute.replace("spec:", "")
              : attributeLabels[attribute];

            return (
              <tr
                key={attribute}
                className={
                  hasDifference
                    ? "different-attribute"
                    : ""
                }
              >
                <th>{label}</th>

                {values.map((value, index) => (
                  <td
                    key={`${attribute}-${products[index].id}`}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default ComparisonTable;