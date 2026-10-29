
import {
  Heart,
  Infinity as InfinityIcon,
  Scale,
  WalletCards,
} from "lucide-react";


import { useNavigate } from "react-router-dom";

const actions = [
  {
    title: "Comparador",
    description: "Compare produtos lado a lado",
    icon: Scale,
    path: "/comparador",
  },
  {
    title: "Lista de desejos",
    description: "Acompanhe produtos que você quer",
    icon: Heart,
    path: "/desejos",
  },
  {
    title: "Feed de ofertas",
    description: "Encontre novas oportunidades",
    icon: InfinityIcon,
    path: "/feed",
  },
  {
    title: "Controle financeiro",
    description: "Acompanhe seus gastos e economia",
    icon: WalletCards,
    path: "/financas",
  },
];

function QuickActions() {
  const navigate = useNavigate();

  return (
    <section className="quick-actions">
      {actions.map((action) => {
        const Icon = action.icon;

        return (
          <button
            key={action.title}
            type="button"
            className="quick-action-card"
            onClick={() => navigate(action.path)}
          >
            <Icon size={27} />

            <div>
              <strong>{action.title}</strong>
              <span>{action.description}</span>
            </div>
          </button>
        );
      })}
    </section>
  );
}

export default QuickActions;