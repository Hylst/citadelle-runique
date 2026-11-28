# Citadelle Runique

Tower defense hexagonal tactique dans un univers médiéval-fantastique. Huit royaumes, des tours évolutives, des sorts et des terrains qui changent la donne.

Jeu HTML5 autonome, jouable dans le navigateur, sans compte et sans serveur de jeu.

## Commandes

Souris ou doigt pour sélectionner une case, construire une tour et lancer les vagues. Les menus permettent de régler la vitesse, la difficulté, le son et les objectifs.

## Technique

React 19, TypeScript, Vite et Tailwind CSS 4. Le build est mono-fichier grâce à `vite-plugin-singlefile`. Les polices Cinzel et Outfit sont servies localement. Aucune ressource externe n'est chargée au runtime.

## Build

```bash
npm ci
npm run build
```

Le build est produit dans `dist/` et se publie sur https://games.hylst.fr/citadelle-runique/.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.

## Crédits

Geoffroy Streit (Hylst), avec l'aide d'une IA.
