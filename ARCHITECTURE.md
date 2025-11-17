# Architecture du Projet ESP32 Emulator

## Vue d'Ensemble

Ce document décrit l'architecture technique du projet, les choix de design, et la stratégie d'évolution vers un émulateur ESP32 complet.

## Structure Monorepo

Le projet utilise une structure monorepo avec workspaces Bun pour organiser le code :

```
esp32-emulator/
├── apps/web/              # Application Next.js (frontend)
├── packages/
│   ├── emulator-core/     # Cœur d'émulation (logique métier)
│   └── shared/            # Types et constantes partagés
└── examples/              # Exemples de programmes
```

### Avantages de cette Structure

1. **Séparation des responsabilités** : UI séparée de la logique d'émulation
2. **Réutilisabilité** : Le core peut être utilisé dans d'autres contextes (CLI, tests, etc.)
3. **Évolutivité** : Facile d'ajouter de nouveaux packages (ex: `packages/wifi-simulator`)
4. **Type-safety** : Partage de types TypeScript entre packages

## Architecture du Cœur d'Émulation

### V1 : Interpréteur Simplifié

```
┌─────────────────────────────────────┐
│      ESP32Emulator (API publique)  │
├─────────────────────────────────────┤
│  - loadProgram()                    │
│  - runContinuous() / runStep()      │
│  - setPinMode() / writePin()        │
│  - getState()                       │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│    SimpleInterpreter (V1)           │
├─────────────────────────────────────┤
│  - Parse Arduino-like code           │
│  - Execute setup() / loop()          │
│  - Call built-in functions           │
└─────────────────────────────────────┘
```

**Limitations V1** :
- Parsing très simplifié (regex-based)
- Pas de support pour variables complexes
- Pas de vrai timing (delay() simulé)

### V2+ : Bridge vers WebAssembly

```
┌─────────────────────────────────────┐
│      ESP32Emulator (API publique)   │
│         (inchangée)                  │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│      WASMBridge                      │
├─────────────────────────────────────┤
│  - Load WASM module                  │
│  - Expose hooks (GPIO, Serial, etc.) │
│  - Manage memory                     │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   esp32-emulator.wasm                │
│   (Compilé depuis C/C++ ESP32)      │
└─────────────────────────────────────┘
```

**Stratégie de Migration** :

1. **Phase 1** : Garder l'interpréteur comme fallback
2. **Phase 2** : Détecter automatiquement si WASM est disponible
3. **Phase 3** : Déprécier l'interpréteur, WASM uniquement

## Flux de Données

### Exécution d'un Programme

```
User Code (C/C++)
    │
    ▼
loadProgram()
    │
    ▼
[V1] SimpleInterpreter.parse()
[V2+] Compile to WASM
    │
    ▼
runContinuous()
    │
    ▼
Loop: runLoopStep() every tick
    │
    ├─► digitalWrite() → onPinChange() → UI Update
    ├─► Serial.print() → onSerialWrite() → Console
    └─► delay() → (simulated, no actual delay)
```

### Interaction avec les Composants Virtuels

```
User clicks Button
    │
    ▼
handleComponentValueChange()
    │
    ▼
emulator.setPinValue(pin, HIGH)
    │
    ▼
Pin state updated
    │
    ▼
onPinChange() callback
    │
    ▼
UI re-renders (BoardView, ComponentsPanel)
```

## Gestion d'État

### État de l'Émulateur

L'état est centralisé dans `EmulatorState` :

```typescript
interface EmulatorState {
  pins: Map<number, PinState>;  // État de chaque pin
  isRunning: boolean;            // Émulation en cours ?
  isPaused: boolean;             // En pause ?
  currentTick: number;           // Nombre de ticks exécutés
  startTime: number;            // Timestamp de démarrage
}
```

**Pourquoi Map et non Array ?**
- Les pins ESP32 ne sont pas séquentiels (0, 2, 4, 12, etc.)
- Map permet un accès O(1) par numéro de pin
- Plus flexible pour ajouter/supprimer des pins dynamiquement

### Synchronisation UI ↔ Émulateur

**Approche V1** : Polling
- Les composants React pollent l'état de l'émulateur toutes les 100ms
- Simple mais pas optimal

**Approche V2+** : Events
- Utiliser `onStateChange` callback pour déclencher des re-renders
- Plus efficace, moins de polling inutile

## Architecture WiFi (Future)

### Design Proposé

```
┌─────────────────────────────────────┐
│   User Code: WiFi.begin(ssid, pwd)  │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   WiFi Hook (intercepté dans WASM)  │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   WiFiSimulator                     │
├─────────────────────────────────────┤
│  - Virtual Networks Manager         │
│  - Connection State Machine         │
│  - Packet Simulator                 │
└──────────────┬──────────────────────┘
               │
               ├─► HTTP Mock Server
               ├─► TCP/UDP Simulator
               └─► WebSocket Bridge (optionnel)
```

### Réseaux Virtuels

```typescript
interface VirtualNetwork {
  ssid: string;
  password?: string;
  encryption: "none" | "wpa" | "wpa2";
  signalStrength: number;  // -100 to 0 dBm
  connectedDevices: string[];  // MAC addresses
}
```

## Architecture Bluetooth/BLE (Future)

### Design Proposé

```
┌─────────────────────────────────────┐
│   User Code: BLEDevice::init()      │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   BLE Hook (intercepté dans WASM)   │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   BLESimulator                      │
├─────────────────────────────────────┤
│  - GATT Services/Characteristics    │
│  - Device Discovery                 │
│  - Connection Management            │
└──────────────┬──────────────────────┘
               │
               ├─► Virtual BLE Devices
               └─► Web Bluetooth API (optionnel)
```

## Compilation C/C++ vers WebAssembly

### Option 1 : Emscripten

**Avantages** :
- Mature et bien documenté
- Support complet de C/C++
- Facile à intégrer

**Inconvénients** :
- Toolchain ESP-IDF peut nécessiter des adaptations
- Taille du WASM peut être importante

### Option 2 : xtensa-esp32-elf-gcc → WASM

**Avantages** :
- Utilise le vrai toolchain ESP32
- Compatibilité maximale avec ESP-IDF

**Inconvénients** :
- Plus complexe à mettre en place
- Nécessite des bindings manuels pour les hooks

### Option 3 : QEMU/xtensa compilé en WASM

**Avantages** :
- Émulation complète du CPU
- Support de tous les périphériques

**Inconvénients** :
- Très lourd (plusieurs MB de WASM)
- Performance peut être un problème

**Recommandation** : Commencer avec Emscripten, migrer vers option 2 si nécessaire.

## Hooks et Bindings

Pour intercepter les appels depuis le code WASM compilé :

```cpp
// Dans le code utilisateur compilé
void digitalWrite(int pin, int value) {
  // Hook appelé depuis WASM
  emulator_hook_digital_write(pin, value);
}

// Dans le bridge TypeScript
export function emulator_hook_digital_write(pin: number, value: number) {
  // Mettre à jour l'état de la pin
  emulator.writePin(pin, value);
}
```

## Performance

### Optimisations V1

- Polling limité à 100ms (pas besoin de 60fps pour les pins)
- État immuable pour React (évite les re-renders inutiles)

### Optimisations Futures

- Web Workers pour l'exécution WASM (ne bloque pas l'UI)
- Virtualisation de la console série (limiter le nombre de messages affichés)
- Lazy loading du WASM (charger seulement quand nécessaire)

## Sécurité

### Sandboxing WASM

- WASM s'exécute dans un sandbox par défaut
- Pas d'accès au système de fichiers
- Pas d'accès réseau direct (tout passe par les hooks)

### Validation du Code Utilisateur

- V1 : Parsing simplifié, pas de validation stricte
- V2+ : Compiler avec flags restrictifs
- Limiter les ressources (mémoire, CPU)

## Tests

### Structure des Tests

```
packages/emulator-core/
├── src/
│   └── emulator.test.ts    # Tests unitaires
└── __tests__/
    └── integration.test.ts # Tests d'intégration
```

### Stratégie de Test

1. **Unitaires** : Tester chaque fonction isolément
2. **Intégration** : Tester le flux complet (load → run → pin change)
3. **E2E** : Tester l'UI complète (optionnel, avec Playwright)

## Déploiement

### Build Process

```bash
# 1. Build packages
bun run --filter '@emulator/*' build

# 2. Build Next.js app
cd apps/web && bun run build

# 3. Output: apps/web/.next/
```

### Optimisations Production

- Code splitting automatique (Next.js)
- Tree shaking des dépendances
- Compression WASM (gzip/brotli)
- CDN pour assets statiques

## Évolutivité

### Ajouter un Nouveau Périphérique

1. Ajouter le type dans `packages/shared/src/types.ts`
2. Créer le stub dans `packages/emulator-core/src/`
3. Implémenter la simulation
4. Ajouter les hooks WASM si nécessaire
5. Créer l'UI dans `apps/web/src/components/`

### Ajouter un Nouveau Composant Virtuel

1. Ajouter le type dans `ComponentType`
2. Implémenter le rendu dans `ComponentsPanel`
3. Gérer les interactions dans la page principale

---

Cette architecture est conçue pour évoluer progressivement d'un simulateur simplifié vers un émulateur ESP32 complet, tout en gardant une API publique stable.
