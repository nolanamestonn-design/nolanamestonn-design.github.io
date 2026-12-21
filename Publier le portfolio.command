#!/bin/bash
# Double-cliquez pour mettre en ligne la dernière version du portfolio
# (recopie les fichiers depuis le dossier PORTFOLIO, puis envoie sur GitHub Pages).
cd "$(dirname "$0")" || exit 1
P="../PORTFOLIO"
rsync -a --delete --exclude ".DS_Store" "$P/img-web" ./
cp "$P/index.html" "$P/itch.css" "$P/traductions.js" "$P/works.js" "$P/anim.js" ./
git add -A
git commit -q -m "Mise à jour du portfolio" 2>/dev/null || echo "(rien de nouveau)"
if git push origin main; then echo "✅ En ligne dans 1 à 2 minutes : https://nolanamestonn-design.github.io/portfolio/"; else echo "❌ L'envoi n'a pas marché, envoyez une capture à Claude."; fi
read -n 1 -s -r -p "Appuyez sur une touche pour fermer."
