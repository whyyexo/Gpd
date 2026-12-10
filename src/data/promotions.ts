/**
 * Bannières promo du menu — destinées à être gérées plus tard en admin.
 * Remplacer / ajouter des entrées ici (ou via CMS/Supabase ensuite).
 *
 * Format image recommandé (Photoshop) : 1600 × 320 px (ratio 5:1), JPG/PNG/WebP.
 * Zone texte sûre : tiers gauche, fond plus sombre pour la lisibilité.
 */
export type PromotionBanner = {
  id: string;
  /** Titre affiché sur la bannière */
  title: string;
  /** Service concerné (affiché en rabais) */
  serviceName: string;
  /** Ex. "-20%", "100$ de rabais" */
  discountLabel: string;
  description?: string;
  descriptionEn?: string;
  image: string;
  /** Clé service pour le builder */
  serviceSlug: string;
  active: boolean;
};

export const PROMOTION_BANNERS: PromotionBanner[] = [];

export function getActivePromotions() {
  return PROMOTION_BANNERS.filter((p) => p.active);
}

export function getPromotionById(id: string) {
  return PROMOTION_BANNERS.find((p) => p.id === id && p.active);
}

export function builderHrefForPromotion(promo: PromotionBanner) {
  const params = new URLSearchParams({
    promo: promo.id,
    service: promo.serviceSlug,
  });
  return `/soumission?${params.toString()}`;
}
