/**
 * Airport and airline reference data. Business logic for search lives in the backend.
 */

export interface Airport {
  code: string;
  city: string;
  cityAlt?: string[];
  country: string;
}

export const airports: Airport[] = [
  { code: "GRU", city: "São Paulo", cityAlt: ["Guarulhos", "SP"], country: "Brasil" },
  { code: "CGH", city: "São Paulo", cityAlt: ["Congonhas", "SP"], country: "Brasil" },
  { code: "GIG", city: "Rio de Janeiro", cityAlt: ["Galeão", "RJ", "Rio"], country: "Brasil" },
  { code: "SDU", city: "Rio de Janeiro", cityAlt: ["Santos Dumont", "RJ", "Rio"], country: "Brasil" },
  { code: "BSB", city: "Brasília", cityAlt: ["DF"], country: "Brasil" },
  { code: "CNF", city: "Belo Horizonte", cityAlt: ["Confins", "BH", "MG"], country: "Brasil" },
  { code: "SSA", city: "Salvador", cityAlt: ["BA", "Bahia"], country: "Brasil" },
  { code: "REC", city: "Recife", cityAlt: ["PE", "Pernambuco"], country: "Brasil" },
  { code: "FOR", city: "Fortaleza", cityAlt: ["CE", "Ceará"], country: "Brasil" },
  { code: "POA", city: "Porto Alegre", cityAlt: ["RS"], country: "Brasil" },
  { code: "CWB", city: "Curitiba", cityAlt: ["PR", "Paraná"], country: "Brasil" },
  { code: "FLN", city: "Florianópolis", cityAlt: ["SC", "Floripa"], country: "Brasil" },
  { code: "VCP", city: "Campinas", cityAlt: ["Viracopos", "SP"], country: "Brasil" },
  { code: "NAT", city: "Natal", cityAlt: ["RN"], country: "Brasil" },
  { code: "MCZ", city: "Maceió", cityAlt: ["AL", "Alagoas"], country: "Brasil" },
  { code: "MIA", city: "Miami", cityAlt: ["Florida", "FL"], country: "EUA" },
  { code: "MCO", city: "Orlando", cityAlt: ["Florida", "FL", "Disney"], country: "EUA" },
  { code: "JFK", city: "Nova York", cityAlt: ["New York", "NY", "NYC"], country: "EUA" },
  { code: "EWR", city: "Newark", cityAlt: ["Nova York", "New York", "NJ"], country: "EUA" },
  { code: "LAX", city: "Los Angeles", cityAlt: ["LA", "California"], country: "EUA" },
  { code: "LIS", city: "Lisboa", cityAlt: ["Lisbon", "Portugal"], country: "Portugal" },
  { code: "OPO", city: "Porto", cityAlt: ["Portugal"], country: "Portugal" },
  { code: "CDG", city: "Paris", cityAlt: ["Charles de Gaulle", "França", "France"], country: "França" },
  { code: "ORY", city: "Paris", cityAlt: ["Orly", "França", "France"], country: "França" },
  { code: "MAD", city: "Madrid", cityAlt: ["Madri", "Espanha", "Spain"], country: "Espanha" },
  { code: "BCN", city: "Barcelona", cityAlt: ["Espanha", "Spain"], country: "Espanha" },
  { code: "FCO", city: "Roma", cityAlt: ["Rome", "Fiumicino", "Itália", "Italy"], country: "Itália" },
  { code: "LHR", city: "Londres", cityAlt: ["London", "Heathrow", "UK", "Inglaterra"], country: "Reino Unido" },
  { code: "EZE", city: "Buenos Aires", cityAlt: ["Ezeiza", "Argentina"], country: "Argentina" },
  { code: "SCL", city: "Santiago", cityAlt: ["Chile"], country: "Chile" },
  { code: "BOG", city: "Bogotá", cityAlt: ["Colombia", "Colômbia"], country: "Colômbia" },
  { code: "LIM", city: "Lima", cityAlt: ["Peru"], country: "Peru" },
  { code: "CUN", city: "Cancún", cityAlt: ["Cancun", "México", "Mexico"], country: "México" },
  { code: "PTY", city: "Cidade do Panamá", cityAlt: ["Panama City", "Panamá"], country: "Panamá" },
  { code: "DXB", city: "Dubai", cityAlt: ["Emirados", "UAE"], country: "Emirados Árabes" },
];

export const airlineAliases: Record<string, string[]> = {
  LATAM: ["latam", "tam", "la"],
  GOL: ["gol", "voegol"],
  Azul: ["azul", "azul linhas"],
  Smiles: ["smiles", "gol smiles"],
  TudoAzul: ["tudoazul", "tudo azul", "azul pontos"],
  "American Airlines": ["american", "aa", "american airlines"],
  TAP: ["tap", "tap portugal", "tap air"],
  United: ["united", "united airlines", "ua"],
  Delta: ["delta", "delta airlines", "dl"],
  "Air France": ["air france", "airfrance", "af"],
  Emirates: ["emirates", "ek"],
  "British Airways": ["british", "british airways", "ba"],
  Iberia: ["iberia", "ib"],
  "Copa Airlines": ["copa", "copa airlines", "cm"],
  Avianca: ["avianca", "av"],
};

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function searchAirports(query: string, limit = 20): Airport[] {
  const q = normalizeText(query);
  if (!q) return [];

  const matches: Airport[] = [];
  for (const airport of airports) {
    const matchesCode = normalizeText(airport.code).includes(q) || airport.code.toLowerCase().includes(q);
    const matchesCity = normalizeText(airport.city).includes(q);
    const matchesCityAlt = airport.cityAlt?.some((alt) => normalizeText(alt).includes(q));
    const matchesCountry = normalizeText(airport.country).includes(q);
    if (matchesCode || matchesCity || matchesCityAlt || matchesCountry) {
      matches.push(airport);
      if (matches.length >= limit) break;
    }
  }
  return matches;
}

export function searchAirlines(query: string, limit = 20): string[] {
  const q = normalizeText(query);
  if (!q) return [];

  const matches: string[] = [];
  for (const [airline, aliases] of Object.entries(airlineAliases)) {
    if (
      airline.toLowerCase().includes(q) ||
      aliases.some((alias) => alias.includes(q))
    ) {
      matches.push(airline);
      if (matches.length >= limit) break;
    }
  }
  return matches;
}

export function getAirportByCode(code: string): Airport | undefined {
  return airports.find((a) => a.code.toUpperCase() === code.toUpperCase());
}

/** Popular airport codes for quick picks (e.g. homepage). */
export const popularAirportCodes = [
  "GRU", "GIG", "BSB", "CNF", "SSA", "REC", "POA", "CWB", "FOR", "MIA", "LIS", "EZE",
];
