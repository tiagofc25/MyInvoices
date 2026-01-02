/**
 * Enum représentant les différents rôles d'un utilisateur au sein d'une entreprise
 * 
 * @enum {string}
 * @property {string} ADMIN - Administrateur avec tous les droits sur l'entreprise
 * @property {string} MEMBER - Membre standard avec droits limités
 * @property {string} VIEWER - Lecteur seul, accès en consultation uniquement
 */
export enum CompanyUserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
  VIEWER = 'viewer',
}

