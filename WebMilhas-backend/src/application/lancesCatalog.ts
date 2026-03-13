/**
 * Server-side catalog: lances só podem ser creditados após pagamento
 * com amount e id conferidos aqui (nunca confiar no cliente só no "amount").
 */
export const LANCE_PACKAGES: Record<string, { lances: number; price: number; description: string }> = {
  pkg_5: { lances: 5, price: 25, description: "Pacote avulso: 5 lances" },
  pkg_10: { lances: 10, price: 45, description: "Pacote avulso: 10 lances" },
  pkg_25: { lances: 25, price: 100, description: "Pacote avulso: 25 lances" },
};

/** Assinaturas: primeiro pagamento credita lances (mock); em produção usar webhook. */
export const SUBSCRIPTION_PLANS: Record<string, { lances: number; price: number; description: string }> = {
  economica: { lances: 15, price: 49.9, description: "Assinatura Classe Econômica" },
  executiva: { lances: 35, price: 89.9, description: "Assinatura Classe Executiva" },
  primeira_classe: { lances: 70, price: 149.9, description: "Assinatura Primeira Classe" },
};
