# Satyagraha (सत्याग्रह) — Offline-First Mesh Emergency & Digital Protection Suite

> **A decentralized, privacy-focused, offline-first emergency mesh network and digital safety toolkit built for civic protection, non-violent movement safety, and emergency response.**

---

## 🔒 Security & Privacy Notice (GitHub Public Repository Ready)

This repository is **100% free of sensitive data, hardcoded secrets, private API keys, or personal credentials**.
- All data stored by the application uses **local on-device Web Crypto API (AES-256-GCM)**.
- Zero tracking, zero telemetry, zero remote databases, and zero server logging.
- Any environment variable configuration (e.g., optional Gemini AI API keys) is managed via `.env.example`.

---

## 📱 Call to Action: Bring Satyagraha to Native Android & iOS

This project currently serves as a fully functional, high-fidelity **Web Application & Progressive Web App (PWA) Reference Architecture**. 

To reach its full real-world potential in critical offline and off-grid scenarios, **we call upon open-source mobile developers, security researchers, and civic technologists to help build native Android & iOS applications!**

### Proposed Native Stack & Roadmap:
- **Android Target**: Android SDK (Kotlin, Jetpack Compose, Android Nearby Connections API / BLE Advertising & Scanning, EncryptedSharedPreferences / Room DB).
- **iOS Target**: iOS SDK (Swift, SwiftUI, CoreBluetooth, Keychain Services, Background Tasks).
- **Cross-Platform Alternative**: React Native / Expo with native BLE mesh plugins, or Flutter with `flutter_reactive_ble`.

### Key Native Capabilities Needed:
1. **True Background BLE Advertising & Scanning**: Enable continuous low-energy peer-to-peer store-and-forward mesh routing even when the app is minimized or the screen is locked.
2. **Lock-Screen Emergency Widgets**: Instant 1-tap SOS and Ambulance dispatch controls accessible directly from Android/iOS lock screens.
3. **Stealth/Covert App Switching**: Seamless integration with OS-level disguise launchers and hardware shortcut triggers (e.g., triple power-button press).
4. **Hardware Cryptographic Enclave**: Hardware-backed key generation (Android Keystore / iOS Secure Enclave) for local evidence vault encryption and tamper-proof hashing.

---

## 🌟 Core Features & Architecture

### 1. 📡 Peer-to-Peer Delay-Tolerant BLE Mesh Simulation
- **Store-and-Forward Mesh Protocol**: Relays emergency SOS packets, hazard warnings, and resource availability nodes across nearby peer devices without requiring cellular networks or internet access.
- **24-Hour Rotating Anonymized Device IDs**: Protects user privacy by dynamically rotating device identifiers (`SG-MESH-XXXX-YYYY`) every 24 hours to prevent physical location tracking.

### 2. 🚑 Ambulance SOS & 1-Tap Emergency Helpline Quick Dial
- **Direct Helpline Calling**: Instant access to national emergency channels (**108 Ambulance**, **102 Maternal/Child**, **112 National Emergency**, **100 Police**, **1091 Women Helpline**, **1098 Childline**).
- **Automated SMS Fallback**: Generates emergency SMS broadcasts with current approximate GPS coordinates to pre-selected trusted contacts when cellular coverage is low.

### 3. 🔐 Encrypted Local Evidence Vault
- **AES-256-GCM On-Device Encryption**: Safely record photo, video, and audio evidence, along with notes.
- **SHA-256 Tamper-Proof Cryptographic Hashes**: Every vault entry is assigned an immutable cryptographic fingerprint to verify file integrity.

### 4. 🧮 Calculator Disguise Mode & Instant Panic Wipe
- **Covert Interface**: Toggleable calculator interface that seamlessly hides sensitive tabs behind a personal PIN (`1234=`).
- **Panic Wipe**: Hold-to-wipe mechanism that permanently purges all local storage, encrypted cards, contacts, and cryptographic keys instantly.

### 5. 📜 Regulatory & Policy Compliance
- **Digital Personal Data Protection (DPDP) Act 2023 & IT Act 2000 (India)** compliant via 100% local on-device processing and user data sovereignty.
- **Google Play Store Policy Aligned**: Clear permission disclosures for Location, Camera/Mic, and Bluetooth mesh relay.

---

## 🛠️ Local Development & Setup

### Prerequisites
- Node.js 18+ or Bun

### Installation & Running

```bash
# 1. Clone the repository
git clone https://github.com/your-username/satyagraha-mesh.git
cd satyagraha-mesh

# 2. Install dependencies
npm install

# 3. Environment variables (Optional)
cp .env.example .env

# 4. Start the local development server
npm run dev
```

### Build for Production
```bash
npm run build
```

---

## ⚖️ License & Community Disclaimer

This project is released under the **MIT License**. It is created strictly for civic safety, non-violent activism, public protection, and disaster response. 

*Emergency Mesh Disclaimer: Peer-to-peer mesh networking operates on a delay-tolerant, best-effort basis. In life-threatening emergencies, always dial official national helpline numbers (112 / 108 / 100) whenever cellular network coverage is available.*
