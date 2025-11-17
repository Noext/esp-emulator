# Roadmap - ESP32 Emulator

## V1 - Simulateur Simplifié ✅ (Actuel)

**Statut** : Implémenté

**Fonctionnalités** :
- ✅ Éditeur de code intégré (Monaco Editor)
- ✅ Interpréteur simplifié Arduino
- ✅ Simulation GPIO (digital read/write)
- ✅ Console série simulée
- ✅ Visualisation de la carte ESP32
- ✅ Composants virtuels (LED, bouton, potentiomètre)
- ✅ Gestion de projets (localStorage)
- ✅ Tests unitaires de base

**Limitations connues** :
- Parsing très simplifié (regex-based)
- Pas de support pour variables complexes
- Pas de vrai timing (delay simulé)
- Pas de support pour fonctions personnalisées

---

## V2 - Compilation C/C++ vers WebAssembly 🎯 (Priorité Haute)

**Objectif** : Remplacer l'interpréteur simplifié par une vraie compilation C/C++ vers WebAssembly.

### Tâches

#### 2.1 Setup Toolchain
- [ ] Intégrer Emscripten ou xtensa-esp32-elf-gcc
- [ ] Créer un build script pour compiler C → WASM
- [ ] Configurer les flags de compilation appropriés

#### 2.2 WASM Bridge
- [ ] Créer `packages/emulator-core/src/wasm-bridge.ts`
- [ ] Implémenter le chargement dynamique de WASM
- [ ] Créer les hooks pour GPIO, Serial, etc.
- [ ] Gérer la mémoire WASM

#### 2.3 Hooks et Bindings
- [ ] Intercepter `digitalWrite()` depuis WASM
- [ ] Intercepter `digitalRead()` depuis WASM
- [ ] Intercepter `Serial.print/println()` depuis WASM
- [ ] Intercepter `analogRead/Write()` depuis WASM
- [ ] Intercepter `pinMode()` depuis WASM

#### 2.4 Migration Progressive
- [ ] Garder l'interpréteur comme fallback
- [ ] Détecter automatiquement WASM disponible
- [ ] Tests de compatibilité avec l'interpréteur

**Estimation** : 2-3 semaines

---

## V3 - Simulation WiFi 📡 (Priorité Moyenne)

**Objectif** : Simuler le WiFi ESP32 avec connexion à des réseaux virtuels.

### Tâches

#### 3.1 WiFi Core
- [ ] Implémenter `WiFiSimulator` dans `packages/emulator-core/src/wifi-simulator.ts`
- [ ] Créer le système de réseaux virtuels
- [ ] Implémenter la state machine de connexion
- [ ] Gérer les événements WiFi (connect, disconnect, etc.)

#### 3.2 Réseaux Virtuels
- [ ] Interface pour créer/gérer des réseaux virtuels
- [ ] Simulation de signal strength (RSSI)
- [ ] Simulation de différents types d'encryption (WPA, WPA2, etc.)
- [ ] UI pour visualiser les réseaux disponibles

#### 3.3 Hooks WiFi
- [ ] Intercepter `WiFi.begin()` depuis WASM
- [ ] Intercepter `WiFi.status()` depuis WASM
- [ ] Intercepter `WiFi.localIP()` depuis WASM
- [ ] Intercepter `WiFi.scanNetworks()` depuis WASM

#### 3.4 Simulation Réseau
- [ ] Mock HTTP/HTTPS requests
- [ ] Simulation TCP/UDP sockets
- [ ] WebSocket bridge (optionnel, pour connexions réelles)
- [ ] Latence et packet loss configurables

**Estimation** : 3-4 semaines

---

## V4 - Simulation Bluetooth/BLE 📶 (Priorité Moyenne)

**Objectif** : Simuler le Bluetooth Low Energy (BLE) de l'ESP32.

### Tâches

#### 4.1 BLE Core
- [ ] Implémenter `BLESimulator` dans `packages/emulator-core/src/bluetooth-simulator.ts`
- [ ] Créer le système GATT (Services, Characteristics)
- [ ] Gérer les événements BLE (connect, disconnect, etc.)

#### 4.2 GATT Implementation
- [ ] Implémenter les Services BLE
- [ ] Implémenter les Characteristics BLE
- [ ] Gérer les propriétés (read, write, notify, etc.)
- [ ] Gérer les descriptors

#### 4.3 Hooks BLE
- [ ] Intercepter `BLEDevice::init()` depuis WASM
- [ ] Intercepter `BLEServer` creation depuis WASM
- [ ] Intercepter `BLEService` et `BLECharacteristic` depuis WASM
- [ ] Intercepter `BLEScanner` depuis WASM

#### 4.4 UI BLE
- [ ] Visualiser les devices BLE simulés
- [ ] Afficher les services et characteristics
- [ ] Interface pour créer des devices BLE virtuels
- [ ] Intégration Web Bluetooth API (optionnel)

**Estimation** : 3-4 semaines

---

## V5 - Autres Périphériques 🔧 (Priorité Basse)

### 5.1 ADC (Analog-to-Digital Converter)
- [ ] Simulation complète ADC 12-bit
- [ ] Support pour tous les canaux ADC
- [ ] Attenuation configurables
- [ ] UI pour visualiser les valeurs analogiques

### 5.2 PWM (Pulse Width Modulation)
- [ ] Simulation PWM avec fréquence et duty cycle
- [ ] Support pour tous les canaux PWM
- [ ] Visualisation de la forme d'onde (optionnel)

### 5.3 I2C
- [ ] Simulation de bus I2C
- [ ] Devices virtuels I2C (capteurs, écrans, etc.)
- [ ] Visualisation du bus I2C

### 5.4 SPI
- [ ] Simulation de bus SPI
- [ ] Devices virtuels SPI
- [ ] Visualisation du bus SPI

### 5.5 UART
- [ ] Simulation complète UART
- [ ] Communication entre devices virtuels
- [ ] Visualisation des données transmises/reçues

**Estimation** : 4-6 semaines (selon priorité)

---

## V6 - Backend et Collaboration 👥 (Future)

**Objectif** : Ajouter un backend pour stocker les projets et permettre la collaboration.

### Tâches

#### 6.1 Backend API
- [ ] API REST pour projets
- [ ] Authentification utilisateurs
- [ ] Base de données (PostgreSQL ou similaire)
- [ ] Upload/download de projets

#### 6.2 Partage de Projets
- [ ] Interface pour partager un projet
- [ ] URLs publiques pour projets
- [ ] Système de permissions (read-only, edit, etc.)

#### 6.3 Collaboration Temps Réel
- [ ] WebSocket pour collaboration
- [ ] Édition de code partagée (Operational Transform ou CRDT)
- [ ] Synchronisation de l'état de l'émulateur

#### 6.4 Fonctionnalités Sociales
- [ ] Galerie de projets publics
- [ ] Système de likes/comments
- [ ] Fork de projets

**Estimation** : 6-8 semaines

---

## V7 - Améliorations UI/UX 🎨 (Ongoing)

### 7.1 Éditeur de Code
- [ ] Autocomplétion ESP-IDF
- [ ] Highlighting syntaxique amélioré
- [ ] Linting en temps réel
- [ ] Formatage automatique

### 7.2 Visualisation
- [ ] Graphiques pour valeurs analogiques
- [ ] Timeline pour debugging
- [ ] Visualisation des signaux PWM
- [ ] Oscilloscope virtuel (optionnel)

### 7.3 Performance
- [ ] Virtualisation de la console série
- [ ] Lazy loading des composants
- [ ] Web Workers pour exécution WASM
- [ ] Optimisation des re-renders React

### 7.4 Accessibilité
- [ ] Support clavier complet
- [ ] Screen reader friendly
- [ ] Thèmes (dark/light)
- [ ] Internationalisation (i18n)

**Estimation** : Ongoing

---

## V8 - Intégrations Externes 🔌 (Future)

### 8.1 Export/Import
- [ ] Export vers Arduino IDE
- [ ] Export vers PlatformIO
- [ ] Import depuis Wokwi
- [ ] Export vers formats standards (JSON, YAML)

### 8.2 CI/CD
- [ ] GitHub Actions integration
- [ ] Tests automatiques sur push
- [ ] Déploiement automatique

### 8.3 API Publique
- [ ] API REST pour intégrer l'émulateur
- [ ] SDK JavaScript/TypeScript
- [ ] Documentation API complète

**Estimation** : 4-6 semaines

---

## Notes sur les Priorités

1. **V2 (WASM)** : Critique pour avoir un vrai émulateur
2. **V3 (WiFi)** : Très demandé, beaucoup de projets ESP32 utilisent WiFi
3. **V4 (BLE)** : Utile mais moins prioritaire que WiFi
4. **V5 (Périphériques)** : Selon la demande utilisateur
5. **V6+ (Backend)** : Nice to have, mais pas critique pour V1-V5

## Contribution

Les contributions sont les bienvenues ! Consultez les issues GitHub pour voir les tâches en cours, ou créez une nouvelle issue pour proposer une fonctionnalité.
