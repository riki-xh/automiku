const sq = {
  nav: {
    listings: "Njoftime",
    sell: "Shto njoftim",
    back: "← Kthehu",
    results: "← Rezultatet",
  },
  home: {
    title: "Gjej pjesë këmbimi",
    subtitle: "Shqipëri · Kosovë · Maqedoni · Mal i Zi",
    searchBtn: "Kërko pjesë",
    popularCategories: "Kategoritë popullore",
  },
  filters: {
    make: "Marka",
    model: "Modeli",
    year: "Viti",
    category: "Kategoria",
    condition: "Gjendja",
    city: "Qyteti / zona",
    conditionNew: "I ri",
    conditionUsed: "I përdorur",
    conditionRefurb: "I rinovuar",
  },
  categories: [
    "Motor dhe transmision",
    "Frenat dhe pezullim",
    "Karoseria",
    "Elektrik",
    "Brendësi",
  ],
  results: {
    count: (n, make, cat) => `${n} njoftime · ${make} · ${cat}`,
    sortNewest: "Më të rejat",
    sortPriceAsc: "Çmimi ↑",
    sortPriceDesc: "Çmimi ↓",
  },
  detail: {
    whatsapp: "WhatsApp",
    call: "Telefono shitësin",
    memberSince: "Anëtar që nga",
    listings: "njoftime",
  },
  conditions: {
    new: "I ri",
    used: "I përdorur",
    refurbished: "I rinovuar",
  },
};

export default sq;
