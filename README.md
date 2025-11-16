# ESP32 Emulator - Web-based ESP32 Simulation Platform

Une application web moderne pour émuler et simuler des programmes ESP32 directement dans le navigateur, inspirée de Wokwi mais avec une architecture extensible et prête pour l'évolution.

## 🌟 Fonctionnalités V1

- ✅ **Éditeur de code** intégré (Monaco Editor) pour C/C++ (Arduino/ESP-IDF)
- ✅ **Simulation simplifiée** d'un ESP32 avec :
  - GPIO (digital read/write)
  - Simulation de loop() et setup()
  - Console série simulée
- ✅ **Visualisation de la carte ESP32** avec pins interactives
- ✅ **Composants virtuels** : LED, bouton poussoir, potentiomètre
- ✅ **Gestion de projets** (stockage local)
- ✅ **Architecture extensible** pour intégration future d'un vrai émulateur ESP32

## 🏗️ Architecture

### Structure Monorepo

```
esp32-emulator/
├── apps/
│   └── web/                    # Application Next.js 16
│       ├── src/
│       │   ├── app/            # Pages Next.js (App Router)
│       │   ├── components/     # Composants React
│       │   └── hooks/          # Hooks React personnalisés
│       └── package.json
├── packages/
│   ├── emulator-core/          # Cœur d'émulation (TypeScript)
│   │   ├── src/
│   │   │   ├── emulator.ts     # Classe principale ESP32Emulator
│   │   │   ├── interpreter.ts  # Interpréteur simplifié Arduino
│   │   │   ├── wifi-stub.ts    # Stub WiFi (TODO)
│   │   │   └── bluetooth-stub.ts # Stub BLE (TODO)
│   │   └── package.json
│   └── shared/                 # Types et constantes partagés
│       ├── src/
│       │   ├── types.ts
│       │   └── constants.ts
│       └── package.json
└── package.json                # Workspace root
```

### Stack Technique

- **Runtime** : Bun
- **Framework** : Next.js 16 (App Router)
- **Langage** : TypeScript (strict)
- **UI** : TailwindCSS
- **Éditeur** : Monaco Editor (VS Code dans le navigateur)
- **Architecture** : Monorepo avec workspaces

## 🚀 Installation et Démarrage

### Prérequis

- [Bun](https://bun.sh) >= 1.0.0

### Installation

```bash
# Installer les dépendances
bun install

# Lancer le serveur de développement
bun run dev
```

L'application sera accessible sur `http://localhost:3000`

### Scripts Disponibles

```bash
bun run dev          # Démarrer le serveur de développement
bun run build        # Build de production
bun run lint         # Linter le code
bun run format       # Formater le code avec Prettier
bun run test         # Lancer les tests
bun run typecheck    # Vérifier les types TypeScript
```

## 📝 Utilisation

### Exemple de Programme

```cpp
void setup() {
  pinMode(2, OUTPUT);
  pinMode(4, INPUT);
  Serial.println("ESP32 Emulator - Ready!");
}

void loop() {
  int buttonState = digitalRead(4);
  
  if (buttonState == HIGH) {
    digitalWrite(2, HIGH);
    Serial.println("LED ON");
  } else {
    digitalWrite(2, LOW);
    Serial.println("LED OFF");
  }
  
  delay(100);
}
```

### Fonctionnalités de l'Interface

1. **Éditeur de Code** (gauche) : Écrivez ou collez votre code C/C++
2. **Contrôles** : Run, Stop, Reset, Step
3. **Vue Carte** : Visualisez l'état des pins ESP32
4. **Composants Virtuels** : Interagissez avec LED, bouton, potentiomètre
5. **Console Série** : Affiche les logs `Serial.print/println`

## 🧪 Tests

```bash
bun test
```

Les tests couvrent actuellement :
- Initialisation de l'émulateur
- Gestion des pins (mode, read/write)
- Chargement et exécution de programmes simples

## 🔮 Roadmap et Évolution Future

### V2 - Intégration d'un Vrai Émulateur ESP32

**Objectif** : Remplacer l'interpréteur simplifié par un vrai cœur d'émulation ESP32.

**Stratégie** :
1. **Compilation C/C++ vers WebAssembly** :
   - Utiliser `xtensa-esp32-elf-gcc` (toolchain ESP-IDF) pour compiler vers WASM
   - Ou utiliser Emscripten pour compiler du code C vers WASM
   - Créer des hooks/bindings pour intercepter les appels GPIO, Serial, etc.

2. **Intégration QEMU/xtensa** :
   - Compiler QEMU avec target xtensa-esp32 vers WebAssembly
   - Exposer les périphériques via des interfaces TypeScript
   - Alternative : Utiliser Renode (framework d'émulation) si disponible en WASM

3. **Architecture proposée** :
   ```
   packages/emulator-core/
   ├── src/
   │   ├── emulator.ts          # API publique (inchangée)
   │   ├── wasm-bridge.ts       # Bridge vers WASM
   │   └── legacy/
   │       └── interpreter.ts   # Ancien interpréteur (déprécié)
   └── wasm/
       └── esp32-emulator.wasm  # Module WASM compilé
   ```

### V3 - Simulation WiFi

**Objectif** : Simuler le WiFi ESP32 avec connexion à des réseaux virtuels.

**Implémentation** :
1. Intercepter les appels `WiFi.begin()`, `WiFi.status()`, etc. dans le code compilé
2. Créer un système de "réseaux virtuels" :
   - Liste de réseaux simulés avec SSID, mot de passe, force du signal
   - Connexion virtuelle qui simule le processus de connexion
3. Simulation de paquets réseau :
   - HTTP/HTTPS : Mock des requêtes vers des endpoints virtuels
   - TCP/UDP : Simulation de sockets avec latence/packet loss configurables
   - WebSocket : Connexion réelle vers un backend pour simuler des interactions réseau
4. Backend optionnel :
   - API REST pour gérer les réseaux virtuels
   - WebSocket pour simuler des communications temps réel

**Fichiers à modifier** :
- `packages/emulator-core/src/wifi-stub.ts` → `wifi-simulator.ts`
- Nouveau : `packages/emulator-core/src/network-simulator.ts`

### V4 - Simulation Bluetooth/BLE

**Objectif** : Simuler le Bluetooth Low Energy (BLE) de l'ESP32.

**Implémentation** :
1. Intercepter les appels BLE (`BLEDevice::init()`, `BLEServer`, etc.)
2. Créer un simulateur BLE :
   - GATT Services et Characteristics virtuels
   - Simulation de devices BLE découverts
   - Événements de connexion/déconnexion
3. Intégration Web Bluetooth API (optionnel) :
   - Permettre la connexion à de vrais devices BLE depuis le navigateur
   - Bridge entre le code simulé et les devices réels
4. UI pour visualiser :
   - Liste des devices BLE simulés
   - Services et characteristics exposés
   - État des connexions

**Fichiers à modifier** :
- `packages/emulator-core/src/bluetooth-stub.ts` → `bluetooth-simulator.ts`
- Nouveau : `packages/emulator-core/src/ble-gatt.ts`

### V5 - Autres Périphériques

- **ADC** : Simulation complète avec résolution 12-bit
- **PWM** : Simulation avec fréquence et duty cycle
- **I2C** : Simulation de bus I2C avec devices virtuels (capteurs, écrans)
- **SPI** : Simulation de bus SPI
- **UART** : Simulation de communication série (déjà partiellement fait via Serial)

### V6 - Backend et Collaboration

- Base de données pour stocker les projets
- Partage de projets entre utilisateurs
- Collaboration en temps réel (édition de code partagée)
- API publique pour intégrer l'émulateur dans d'autres outils

## 🏛️ Architecture Technique Détaillée

### Cœur d'Émulation (`@emulator/core`)

Le cœur d'émulation expose une API publique stable :

```typescript
class ESP32Emulator {
  loadProgram(sourceCode: string): LoadProgramResult
  runContinuous(): void
  runStep(): void
  stop(): void
  reset(): void
  setPinMode(pin: number, mode: PinMode): void
  writePin(pin: number, value: PinValue): void
  readPin(pin: number): PinValue
  setPinValue(pin: number, value: PinValue): void // Pour composants externes
  getState(): EmulatorState
}
```

**Évolution** : Cette API restera stable, mais l'implémentation interne évoluera :
- V1 : Interpréteur TypeScript simplifié
- V2+ : Bridge vers WASM avec vrai CPU ESP32

### Interpréteur Simplifié (`interpreter.ts`)

L'interpréteur V1 comprend un sous-ensemble minimal d'Arduino :
- `pinMode()`, `digitalWrite()`, `digitalRead()`
- `analogRead()`, `analogWrite()`
- `delay()` (simulé, pas de vrai délai)
- `Serial.print/println()`
- Structure `setup()` et `loop()`

**Limitations V1** :
- Pas de variables complexes
- Pas de fonctions personnalisées
- Parsing très simplifié (regex-based)

**Future** : Remplacé par compilation C → WASM

### Composants Virtuels

Les composants virtuels sont des entités React qui :
1. Se connectent à des pins ESP32 spécifiques
2. Réagissent aux changements d'état des pins (LED s'allume)
3. Modifient l'état des pins quand l'utilisateur interagit (bouton)

**Architecture extensible** : Facile d'ajouter de nouveaux composants (écran LCD, capteur de température, etc.)

## 📚 Documentation Technique

### Ajouter un Nouveau Composant Virtuel

1. Ajouter le type dans `packages/shared/src/types.ts` :
   ```typescript
   export type ComponentType = "LED" | "BUTTON" | "POTENTIOMETER" | "YOUR_COMPONENT";
   ```

2. Implémenter le rendu dans `apps/web/src/components/ComponentsPanel.tsx`

3. Gérer les interactions dans la page principale (`apps/web/src/app/page.tsx`)

### Étendre l'Interpréteur

Pour ajouter une fonction Arduino dans V1 :

1. Modifier `packages/emulator-core/src/interpreter.ts`
2. Ajouter la fonction dans `registerBuiltins()`
3. Implémenter la logique de simulation

**Note** : Dans V2+, les fonctions seront interceptées depuis le code WASM compilé.

## 🤝 Contribution

Ce projet est en développement actif. Les contributions sont les bienvenues !

## 📄 Licence

[À définir]

---

**Note** : Ce projet est une V1 fonctionnelle mais simplifiée. L'architecture est conçue pour évoluer vers un émulateur ESP32 complet avec support WiFi, BLE, et autres périphériques.
