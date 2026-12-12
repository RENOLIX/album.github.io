# Sublimax — albums photo

Boutique d'albums photo en React (Vite) avec une galerie 3D (React Three Fiber) qu'on parcourt au défilement.

## Lancer en local

```bash
npm install
npm run dev
```

## Mettre en ligne

Chaque push sur `main` déploie le site sur GitHub Pages (`.github/workflows/deploy.yml`).

## Modifier le catalogue

- Albums, descriptions et **prix (exemples à remplacer)** : `src/data/albums.js`
- Nouvelles photos : déposer l'image dans `raw-albums/`, puis `node scripts/detourer.mjs <fichier>` pour la détourer et `node scripts/variantes.mjs` pour créer la version légère (sortie dans `public/albums/`).

Le panier est une démo : aucun paiement réel.
