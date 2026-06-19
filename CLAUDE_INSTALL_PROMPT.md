# Installation via Claude Code

Ce prompt s'utilise avec **Claude Code** (pas Claude.ai web). Claude Code
exécute les commandes lui-même : tu approuves chaque action en cliquant,
mais tu n'as **rien à copier-coller** côté code.

**Pré-requis utilisateur** :

- Claude Code installé ([claude.com/claude-code](https://claude.com/claude-code))
- Compte Anthropic actif (Claude Pro/Max ou crédits API)
- Windows 10/11, macOS ou Linux
- Node.js 18+ sur PATH ([nodejs.org](https://nodejs.org))
- Git (pour cloner le repo — déjà installé si tu as installé Claude Code)
- ffmpeg n'est PAS requis séparément : il est embarqué via `ffmpeg-static`.

---

## Comment utiliser

1. Ouvre un terminal (PowerShell, Terminal macOS, ou bash Linux) dans n'importe quel dossier.
2. Lance Claude Code : `claude`
3. Copie tout le bloc ci-dessous **entre les lignes ```** et colle-le dans la conversation.
4. Approuve les commandes au fur et à mesure (Claude Code te demande pour chaque action).

L'install complète prend 2-4 minutes (le téléchargement de Chromium par Puppeteer est le plus long).

À partir de l'install, tape `/design-video-render` dans **n'importe quel projet Claude Code** et donne-lui ton dossier d'export Claude Design : il en sort un vrai `.mp4`.

---

```
Je veux installer le skill Claude Code "design-video-render" depuis le repo public
https://github.com/Hectelion-SA/claude-design-video-render

Voici ce que je voudrais que tu fasses pour moi, étape par étape :

1. Clone le repo dans mon dossier home :
   - Vérifie d'abord si le dossier existe déjà : ~/Github/design-video-render
     (Windows : %USERPROFILE%\Github\design-video-render)
   - Si oui : cd dedans et fais `git pull`
   - Sinon : clone-le avec `git clone https://github.com/Hectelion-SA/claude-design-video-render.git ~/Github/design-video-render`
     (Windows : git clone ... %USERPROFILE%\Github\design-video-render)

2. Lance le script d'installation :
   - Windows (PowerShell) : `& "$env:USERPROFILE\Github\design-video-render\install.ps1"`
   - macOS/Linux : `bash ~/Github/design-video-render/install.sh` (voir README si install.sh
     pas disponible : copie manuelle du dossier skill/ + `npm install` dans skill/scripts/ suffit)

3. Le script va :
   - vérifier Node.js
   - copier le skill dans ~/.claude/skills/design-video-render/
   - lancer `npm install` (Puppeteer télécharge Chromium, ffmpeg-static embarque ffmpeg)

4. Une fois l'install terminée, confirme-moi avec :
   - Le chemin où le skill a été installé
   - Que je peux maintenant taper /design-video-render dans n'importe quel projet

Important :
- Si une commande échoue, lis l'erreur et propose-moi une correction.
- Ne pousse rien sur Git, ne crée pas de commit, n'envoie rien sur Internet
  à part le git clone et le npm install (Chromium + paquets npm).
- Ne modifie aucun de mes fichiers existants en dehors de :
   ~/Github/design-video-render/ (clone du repo)
   ~/.claude/skills/design-video-render/ (skill installé)
```

---

## Si quelque chose se passe mal

### Node.js pas trouvé

Installe Node.js 18+ depuis [nodejs.org](https://nodejs.org/). Sur Windows, l'installeur
ajoute Node au PATH automatiquement — rouvre ton terminal après l'installation.

### Erreur lors du git clone

Le repo étant **public**, aucune authentification n'est nécessaire pour le clone.
Si tu as une erreur Git, configure d'abord ton identité :

```bash
git config --global user.name "Ton Nom"
git config --global user.email "ton@email.com"
```

### Le skill `/design-video-render` n'apparaît pas dans Claude Code

Redémarre Claude Code (`/exit` puis `claude`). Si toujours pas visible, vérifie
manuellement que le dossier `~/.claude/skills/design-video-render/` existe et contient
`SKILL.md`.

### `npm install` lent ou bloqué sur Chromium

Puppeteer télécharge une version de Chromium (~150 Mo) au premier `npm install`.
Il est ensuite mis en cache dans `~/.cache/puppeteer` : les installs suivantes sont rapides.

---

## Utilisation après installation

Dans **n'importe quel projet Claude Code**, tape :

```
/design-video-render
```

Donne-lui le dossier d'export Claude Design (celui qui contient `_ds/<id>/styles.css`
et le `Promo.jsx`). Le skill :

1. copie son dossier `scripts/` dans l'export en le renommant `_render/` ;
2. règle le bloc CONFIG selon l'export (fichier source, taille `1080×1080` ou `1080×1920`, durée) ;
3. lance `build.js` → `render.js` → `encode.js` ;
4. te sort un `promo.mp4` à la racine de l'export.

---

## Désinstaller

Supprime le dossier du skill :

- Windows (PowerShell) :
  ```
  Remove-Item -Recurse -Force "$env:USERPROFILE\.claude\skills\design-video-render"
  ```
- macOS / Linux :
  ```
  rm -rf ~/.claude/skills/design-video-render
  ```

Et le clone du repo si tu n'en as plus besoin :

- Windows : `Remove-Item -Recurse -Force "$env:USERPROFILE\Github\design-video-render"`
- macOS / Linux : `rm -rf ~/Github/design-video-render`
