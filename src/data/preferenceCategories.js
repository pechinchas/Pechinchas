import { categories } from "./categories";

const preferenceDetails = {
  eletronicos: {
    related: ["games", "eletrodomesticos"],
    topics: [
      {
        id: "e-fones",
        label: "Fones de ouvido",
        keywords: ["fone", "headphone", "jbl", "sony"],
      },
      {
        id: "e-celulares",
        label: "Celulares",
        keywords: ["smartphone", "galaxy", "celular"],
      },
      {
        id: "e-notebooks",
        label: "Notebooks",
        keywords: ["notebook", "lenovo", "laptop"],
      },
      {
        id: "e-tvs",
        label: "Televisores",
        keywords: ["smart tv", "televisor", "oled"],
      },
    ],
  },

  casa: {
    related: ["eletrodomesticos", "beleza"],
    topics: [
      {
        id: "c-decoracao",
        label: "Decoração",
        keywords: ["decoração", "luminária", "tapete"],
      },
      {
        id: "c-cozinha",
        label: "Cozinha",
        keywords: ["cozinha", "panela", "utensílio"],
      },
      {
        id: "c-organizacao",
        label: "Organização",
        keywords: ["organizador", "armário", "prateleira"],
      },
    ],
  },

  moda: {
    related: ["beleza", "esportes"],
    topics: [
      {
        id: "m-tenis",
        label: "Tênis",
        keywords: ["tênis", "adidas", "nike"],
      },
      {
        id: "m-roupas",
        label: "Roupas",
        keywords: ["camisa", "calça", "roupa"],
      },
      {
        id: "m-acessorios",
        label: "Acessórios",
        keywords: ["bolsa", "relógio", "óculos"],
      },
    ],
  },

  eletrodomesticos: {
    related: ["casa", "eletronicos"],
    topics: [
      {
        id: "d-cafeteiras",
        label: "Cafeteiras",
        keywords: ["cafeteira", "nespresso"],
      },
      {
        id: "d-airfryer",
        label: "Air Fryers",
        keywords: ["air fryer", "fritadeira"],
      },
      {
        id: "d-cozinha",
        label: "Eletrodomésticos de cozinha",
        keywords: ["liquidificador", "micro-ondas"],
      },
    ],
  },

  beleza: {
    related: ["moda", "casa"],
    topics: [
      {
        id: "b-cabelo",
        label: "Cabelos",
        keywords: ["secador", "chapinha", "cabelo"],
      },
      {
        id: "b-pele",
        label: "Cuidados com a pele",
        keywords: ["hidratante", "protetor solar"],
      },
      {
        id: "b-perfumes",
        label: "Perfumes",
        keywords: ["perfume", "fragrância"],
      },
    ],
  },

  esportes: {
    related: ["moda", "games"],
    topics: [
      {
        id: "s-academia",
        label: "Academia",
        keywords: ["halter", "academia"],
      },
      {
        id: "s-corrida",
        label: "Corrida",
        keywords: ["corrida", "runfalcon", "tênis"],
      },
      {
        id: "s-ciclismo",
        label: "Ciclismo",
        keywords: ["bicicleta", "ciclismo"],
      },
    ],
  },

  games: {
    related: ["eletronicos", "esportes"],
    topics: [
      {
        id: "g-consoles",
        label: "Consoles",
        keywords: ["xbox", "playstation", "console"],
      },
      {
        id: "g-acessorios",
        label: "Acessórios gamer",
        keywords: ["controle", "mouse gamer", "headset"],
      },
      {
        id: "g-jogos",
        label: "Jogos",
        keywords: ["jogo", "game"],
      },
    ],
  },
};

// Aproveitamos as categorias globais do Tutorial 2.

export const preferenceCategories = categories.map(
  (category) => ({
    ...category,
    related:
      preferenceDetails[category.slug]?.related || [],
    topics:
      preferenceDetails[category.slug]?.topics || [],
  })
);
