#!/bin/sh

# Script d'entrypoint pour injecter les variables d'environnement dans index.html
# Les variables sont injectées au démarrage du conteneur, permettant de changer
# l'API_URL sans rebuild l'image Docker

echo "🚀 Injection des variables d'environnement..."
echo "   API_URL: ${API_URL}"
echo "   ENVIRONMENT: ${ENVIRONMENT}"

# Remplacer les variables d'environnement dans index.html
envsubst '${API_URL} ${ENVIRONMENT}' < /usr/share/nginx/html/index.html > /usr/share/nginx/html/index.html.tmp
mv /usr/share/nginx/html/index.html.tmp /usr/share/nginx/html/index.html

echo "✅ Variables d'environnement injectées avec succès!"

# Lancer nginx
exec nginx -g "daemon off;"

