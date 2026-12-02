# Tonies (Toniebox)

Lit les données de vos Tonieboxes et Creative-Tonies depuis le cloud Tonies : niveau de batterie de chaque Toniebox, nombre de chapitres et temps d'enregistrement restant de chaque Creative-Tonie.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le magasin des intégrations externes.
2. Cherchez **Tonies (Toniebox)** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration** et renseignez :

- l'**E-mail** et le **Mot de passe** de votre compte Tonies (mytonies) ;
- l'**Intervalle de rafraîchissement** : fréquence de lecture du cloud (60 s minimum, 300 s par défaut) ;
- le **Seuil de batterie faible** : niveau sous lequel le déclencheur « Batterie de Toniebox faible » part.

Enregistrez, puis utilisez **Tester la connexion** : l'intégration indique combien de Tonieboxes et de Creative-Tonies elle a trouvés. L'intégration ne parle qu'au cloud Tonies (pas de connexion locale). Le mot de passe est stocké comme un secret et n'est jamais écrit dans les logs.

## Utilisation

Chaque Toniebox devient un appareil avec une mesure **Batterie**. Chaque Creative-Tonie devient un appareil avec **Chapitres** et **Temps restant**. Tout est en lecture seule. Ajoutez-les à vos tableaux de bord depuis l'écran des appareils de Gladys.

Limites : l'état de lecture et le volume ne sont pas exposés par l'API du cloud Tonies utilisée ici ; la batterie dépend de ce que le cloud renvoie pour votre boîte.

## Scènes et tableaux de bord

- **Déclencheurs** : _Batterie de Toniebox faible_ (part une fois quand la batterie passe sous le seuil, variable `battery`) et _Contenu d'un Creative-Tonie modifié_ (variables `chapters` et `previous_chapters`).
- **Action** : _Rafraîchir les Tonies_ lit le cloud immédiatement et renvoie le nombre de Tonieboxes et de Creative-Tonies trouvés.
- **Widget** : _Tonies_ affiche les batteries (en direct), les chapitres et le temps restant de chaque Creative-Tonie, et un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-tonies-toniebox/issues). Retirez votre mot de passe de tout log que vous partagez.
