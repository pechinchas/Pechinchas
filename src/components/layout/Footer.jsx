import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <strong>Pechincha$</strong>
        <p>Encontre. Compare. Economize.</p>
      </div>

      <Link to="/painel-lojista">
        Quero cadastrar minha loja
      </Link>

      <p>
        Projeto desenvolvido para ajudar pessoas a tomarem
        melhores decisões de compra.
      </p>
    </footer>
  );
}

export default Footer;