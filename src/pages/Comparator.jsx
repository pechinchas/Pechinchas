
import { useEffect, useState } from "react";
import { Scale, Trash2, ShoppingBag } from "lucide-react";

import AttributeSelector from "../components/comparator/AttributeSelector";
import ComparisonProducts from "../components/comparator/ComparisonProducts";
import ComparisonTable from "../components/comparator/ComparisonTable";
import ProductSelector from "../components/comparator/ProductSelector";
import { useWishlist } from "../context/useWishlist";
import { useComparator } from "../context/ComparatorContext";
import { useAuth } from "../context/AuthContext";

const defaultAttributes = [
  "price",
  "discount",
  "rating",
  "store",
  "shipping",
];

function Comparator() {
  const { user } = useAuth();

  const chosenStorageKey =
    `pechinchas-chosen-product:${user?.id ?? "guest"}`;

  const {
    selectedProducts,
    clearComparator,
  } = useComparator();

  const {
    addToWishlist,
    isInWishlist,
  } = useWishlist();

  const [selectedAttributes, setSelectedAttributes] =
    useState(defaultAttributes);

  const [chosenProductId, setChosenProductId] =
    useState(() => {
      const saved = localStorage.getItem(chosenStorageKey);

      return saved !== null
        ? Number(saved)
        : null;
    });

  useEffect(() => {
    if (chosenProductId !== null) {
      localStorage.setItem(
        chosenStorageKey,
        String(chosenProductId)
      );
    } else {
      localStorage.removeItem(chosenStorageKey);
    }
  }, [chosenProductId, chosenStorageKey]);

  // Limpa a escolha se o produto escolhido for removido
  // da lista de produtos selecionados.
  useEffect(() => {
    if (
      chosenProductId !== null &&
      !selectedProducts.some(
        (product) => product.id === chosenProductId
      )
    ) {
      setChosenProductId(null);
    }
  }, [selectedProducts, chosenProductId]);

  function handleChooseProduct(productId) {
    if (chosenProductId === productId) {
      setChosenProductId(null);
      return;
    }

    setChosenProductId(productId);
  }

  function handlePlanChosenProduct() {
    const chosenProduct = selectedProducts.find(
      (product) => product.id === chosenProductId
    );

    if (!chosenProduct) {
      return;
    }

    const result = addToWishlist(
      chosenProduct,
      {
        source: "comparator",
        planned: true,
      }
    );

    window.alert(result.message);
  }

  function handleClearComparator() {
    clearComparator();
    setChosenProductId(null);
  }

  return (
    <main className="comparator-page">
      <header className="comparator-header">
        <div>
          <span className="comparator-eyebrow">
            <Scale size={18} />
            Comparador
          </span>

          <h1>Compare seus produtos</h1>

          <p>
            Selecione de 2 a 4 produtos da mesma categoria
            e escolha os atributos mais importantes para você.
          </p>
        </div>

        {selectedProducts.length > 0 && (
          <button
            type="button"
            className="clear-comparator-button"
            onClick={handleClearComparator}
          >
            <Trash2 size={17} />
            Limpar comparação
          </button>
        )}
      </header>

      <ProductSelector />

      {selectedProducts.length > 0 && (
        <>
          <section className="comparison-area">
            <div className="comparison-count">
              <strong>
                {selectedProducts.length}/4
              </strong>
              produtos selecionados

              {selectedProducts.length === 1 && (
                <span>
                  Adicione mais um produto para começar
                  uma comparação.
                </span>
              )}
            </div>

            <ComparisonProducts
              selectedProducts={selectedProducts}
              chosenProductId={chosenProductId}
              onChooseProduct={handleChooseProduct}
            />

            {selectedProducts.length >= 2 && (
              <>
                <AttributeSelector
                  selectedProducts={selectedProducts}
                  selectedAttributes={selectedAttributes}
                  setSelectedAttributes={setSelectedAttributes}
                />

                <ComparisonTable
                  products={selectedProducts}
                  selectedAttributes={selectedAttributes}
                />
              </>
            )}
          </section>
        </>
      )}

      {selectedProducts.length === 0 && (
        <section className="empty-comparator">
          <Scale size={50} />

          <h2>Seu comparador está vazio</h2>

          <p>
            Escolha produtos acima ou adicione um produto
            diretamente pela página de detalhes.
          </p>
        </section>
      )}

      {chosenProductId !== null && (
        <section className="purchase-choice">
          <div>
            <span>Sua escolha após a comparação</span>

            <strong>
              {
                selectedProducts.find(
                  (product) => product.id === chosenProductId
                )?.name
              }
            </strong>

            <p>
              Este produto foi marcado como uma possível
              compra. Isso ainda não significa que a compra
              foi realizada.
            </p>

            <button
              type="button"
              className="plan-chosen-product-button"
              onClick={handlePlanChosenProduct}
            >
              <ShoppingBag size={17} />

              {isInWishlist(chosenProductId)
                ? "Atualizar como compra planejada"
                : "Salvar como compra planejada"}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

export default Comparator;
