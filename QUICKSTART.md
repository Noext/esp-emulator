# Guide de Démarrage Rapide

## Installation

```bash
# Installer Bun (si pas déjà installé)
curl -fsSL https://bun.sh/install | bash

# Cloner le projet (ou naviguer dans le workspace)
cd esp32-emulator

# Installer les dépendances
bun install
```

## Démarrage

```bash
# Lancer le serveur de développement
bun run dev
```

L'application sera accessible sur `http://localhost:3000`

## Premiers Pas

### 1. Écrire un Programme Simple

Dans l'éditeur de code, essayez ce programme :

```cpp
void setup() {
  pinMode(2, OUTPUT);
  Serial.println("Hello ESP32!");
}

void loop() {
  digitalWrite(2, HIGH);
  delay(500);
  digitalWrite(2, LOW);
  delay(500);
}
```

### 2. Lancer la Simulation

1. Cliquez sur **Run** pour démarrer la simulation
2. Observez la LED sur GPIO2 clignoter dans le panneau des composants
3. Regardez les messages dans la console série

### 3. Interagir avec les Composants

- **LED** : S'allume/éteint selon l'état de GPIO2
- **Bouton** : Cliquez et maintenez pour mettre GPIO4 à HIGH
- **Potentiomètre** : Utilisez le slider pour changer la valeur de GPIO34

### 4. Utiliser le Mode Step

1. Cliquez sur **Step** pour exécuter une seule itération de `loop()`
2. Utile pour déboguer votre code pas à pas

## Exemples Inclus

Le dossier `examples/` contient plusieurs exemples :

- `blink-led.ino` : Clignotement simple d'une LED
- `button-led.ino` : Contrôle d'une LED avec un bouton
- `potentiometer-led.ino` : Contrôle de luminosité avec un potentiomètre

Pour utiliser un exemple :
1. Ouvrez le fichier dans votre éditeur
2. Copiez le code
3. Collez-le dans l'éditeur web

## Sauvegarder un Projet

1. Écrivez votre code
2. Cliquez sur **Save Project**
3. Le projet est sauvegardé dans le localStorage de votre navigateur
4. Utilisez le menu déroulant **Load Project** pour charger un projet sauvegardé

## Dépannage

### L'application ne démarre pas

- Vérifiez que Bun est installé : `bun --version`
- Vérifiez que les dépendances sont installées : `bun install`
- Vérifiez les logs dans la console

### Le code ne s'exécute pas

- Vérifiez que votre code a une fonction `loop()`
- Vérifiez la console série pour les erreurs
- Assurez-vous que les pins utilisées existent (0-39)

### Les composants ne réagissent pas

- Vérifiez que les pins sont configurées correctement (`pinMode`)
- Pour un bouton : la pin doit être en `INPUT`
- Pour une LED : la pin doit être en `OUTPUT`

## Prochaines Étapes

- Consultez le [README.md](README.md) pour plus d'informations
- Lisez [ARCHITECTURE.md](ARCHITECTURE.md) pour comprendre l'architecture
- Consultez [ROADMAP.md](ROADMAP.md) pour voir les fonctionnalités à venir

## Support

Pour signaler un bug ou proposer une fonctionnalité, créez une issue sur GitHub.
