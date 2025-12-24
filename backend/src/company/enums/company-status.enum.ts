/**
 * Enum représentant les différents états possibles d'une entreprise
 * 
 * @enum {string}
 * @property {string} ONBOARDING_PENDING - L'entreprise vient d'être créée, l'onboarding n'est pas terminé
 * @property {string} ACTIVE - L'entreprise est active et peut utiliser toutes les fonctionnalités
 * @property {string} SUSPENDED - L'entreprise est temporairement suspendue
 * @property {string} INACTIVE - L'entreprise est inactive (compte fermé)
 */
export enum CompanyStatus {
  ONBOARDING_PENDING = 'onboarding_pending',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  INACTIVE = 'inactive',
}

