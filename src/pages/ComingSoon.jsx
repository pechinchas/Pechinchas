import { Link } from "react-router-dom";

function ComingSoon({ title }) {
  return (
    <main className="coming-soon">
      <h1>{title}</h1>

      <p>
        Esta funcionalidade será desenvolvida nas próximas etapas
        do Pechincha$.
      </p>

      <Link to="/" className="back-home">
        Voltar para Home
      </Link>
    </main>
  );
}

export default ComingSoon;