import { useParams } from "react-router-dom";

function Category() {
  const { category } = useParams();

  return (
    <main className="temporary-page">
      <h1>Categoria</h1>

      <p>
        Categoria selecionada: <strong>{category}</strong>
      </p>
    </main>
  );
}

export default Category;