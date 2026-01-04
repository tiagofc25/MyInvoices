/**
 * Configuration de l'environnement chargée depuis les variables d'environnement
 */

interface EnvironmentConfig {
  apiUrl: string;
  environment: string;
}

/**
 * Récupère la configuration depuis les variables d'environnement
 * Les variables peuvent être définies via:
 * - window.env injecté dans index.html (recommandé)
 * - Variables par défaut pour le développement
 */
function getEnvironmentConfig(): EnvironmentConfig {
  // Essayer de récupérer depuis window.env (si injecté dans index.html)
  const windowEnv = (window as any).env;
  
  return {
    apiUrl: windowEnv?.API_URL || 'http://localhost:3000',
    environment: windowEnv?.ENVIRONMENT || 'development'
  };
}

export const environment = getEnvironmentConfig();

export const isProduction = () => environment.environment === 'production';
export const isDevelopment = () => environment.environment === 'development';

