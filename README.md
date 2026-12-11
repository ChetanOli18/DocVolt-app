# 🔐 DocVault – Secure Document Manager

**Your Documents. One Secure Place.**

DocVault is a privacy-focused Android document management application built with React Native and Expo. It helps users securely organize, manage, and access their important personal documents in one convenient place.

The application is designed to make document management simple while prioritizing privacy, security, and an intuitive user experience.

## 📱 Project Overview

| Detail               | Description             |
| -------------------- | ----------------------- |
| Project Name         | DocVault                |
| App Type             | Secure Document Manager |
| Platform             | Android                 |
| Framework            | React Native            |
| Development Platform | Expo                    |
| Language             | TypeScript              |
| Navigation           | Expo Router             |
| Database             | SQLite                  |
| App Package          | `com.docvault.app`      |
| Project Status       | Under Development       |

## ✨ Features

### 🔐 1. PIN Lock & Biometric Authentication

- Secure app access using a PIN.
- Biometric authentication support.
- Fingerprint authentication where supported by the device.
- App locking and privacy protection.

### 📂 2. Document Management

- Import PDF documents.
- Import images from the device.
- Scan documents using the camera.
- Organize documents into categories.
- Search documents easily.
- View document information and metadata.

### 🗂️ 3. Document Categories

Organize documents into categories such as:

- Identity
- Education
- Finance
- Insurance
- Personal
- Others

### 🔒 4. Document Encryption

- Document encryption functionality.
- Secure key management architecture.
- Privacy-focused document storage.

### 📊 5. Home Dashboard

- Overview of stored documents.
- Category-wise document organization.
- Recent documents.
- Search functionality.
- Document expiry overview.

### 📅 6. Document Expiry Management

- Add document issue dates.
- Set expiry dates.
- Track documents approaching expiration.
- Plan expiry reminders.

### 💾 7. Local Data Persistence

- SQLite-based document metadata storage.
- Local document file storage.
- Retain document records after application restart.
- Offline-first document management approach.

## 🛠️ Technology Stack

| Technology                | Purpose                                |
| ------------------------- | -------------------------------------- |
| React Native              | Cross-platform mobile development      |
| Expo                      | Development and native project tooling |
| TypeScript                | Type-safe development                  |
| Expo Router               | Application navigation                 |
| Expo SQLite               | Local database                         |
| Expo SecureStore          | Secure local key/value storage         |
| Expo Local Authentication | Biometric authentication               |
| Expo Document Picker      | Document importing                     |
| Expo FileSystem           | Local file management                  |
| Expo Camera               | Document scanning                      |
| Lucide Icons              | Application icons                      |
| EAS Build                 | Application builds                     |

## 🎨 Design System

DocVault follows a clean, modern and professional interface.

**Color Palette**

| Color          | Hex Code  |
| -------------- | --------- |
| Primary        | `#173B67` |
| Secondary      | `#3B82F6` |
| Background     | `#F6F8FC` |
| Surface        | `#FFFFFF` |
| Primary Text   | `#172033` |
| Secondary Text | `#718096` |
| Success        | `#16A34A` |
| Warning        | `#F59E0B` |
| Danger         | `#DC2626` |

## 📂 Project Structure

```text
DocVault/
│
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── onboarding/
│   ├── auth/
│   ├── (tabs)/
│   ├── documents/
│   └── premium/
│
├── src/
│   ├── components/
│   │   ├── common/
│   │   ├── documents/
│   │   └── dashboard/
│   │
│   ├── constants/
│   ├── database/
│   ├── features/
│   │   ├── auth/
│   │   ├── documents/
│   │   ├── reminders/
│   │   └── premium/
│   │
│   ├── hooks/
│   ├── services/
│   │   ├── encryption/
│   │   ├── storage/
│   │   ├── notifications/
│   │   └── backup/
│   │
│   ├── store/
│   ├── theme/
│   ├── types/
│   └── utils/
│
├── assets/
├── app.json
├── package.json
└── README.md
```

*Note: This represents the intended project organization. Actual files may vary as development continues.*

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS)
- npm
- Android Studio
- Android SDK
- Java Development Kit compatible with the installed Android Gradle Plugin
- Expo development environment

### Installation

1. Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

2. Navigate to the project directory:

```bash
cd DocVault
```

3. Install dependencies:

```bash
npm install
```

4. Start the Expo development server:

```bash
npx expo start
```

For a native Android development build, use the appropriate Expo development build workflow.

## 🔐 Security & Privacy

Security is a core part of DocVault's design.

The project includes security-related functionality such as PIN authentication, biometric authentication and document encryption.

Planned security improvements include:

- Encrypted database using SQLCipher.
- Strong encryption key protection.
- Secure key lifecycle management.
- Automatic application locking.
- App-switcher privacy protection.
- Secure backup and recovery.

Security implementation and production readiness must be independently verified before storing highly sensitive documents.

## 🗺️ Development Roadmap

- [x] Project foundation and navigation
- [x] Home dashboard UI
- [x] Document management UI
- [x] PDF import
- [x] Image import
- [x] Camera document scanning
- [x] Document categorization
- [x] Document search
- [x] SQLite metadata persistence
- [x] PIN lock
- [x] Biometric authentication
- [x] Document encryption functionality
- [x] Complete document preview and sharing
- [x] Verify expiry tracking and reminder notifications
- [x] Complete SQLCipher integration and security audit
- [ ] Secure backup and restore
- [ ] Premium features and monetization
- [x] Final Android testing
- [ ] Google Play Store release

## 💰 Monetization Strategy

Potential monetization options include:

**Free Plan**

- Local document management.
- Basic document organization.
- PIN and biometric protection.
- Document search.

**Premium Plan**

- Advanced backup and restore.
- Cloud synchronization.
- Advanced document management features.
- Additional storage options.

Monetization features are planned and should not be considered available until implemented.

## 📌 Project Status

DocVault is currently under active development.

The primary focus is building a reliable, offline-first document management application with strong privacy and security foundations.

The project is not yet production-ready.

## 👨‍💻 Developer

**Chet Bahadur Oli**

BCA Graduate | Aspiring Software Developer

Interested in:

- Mobile Application Development
- React Native & Expo
- Python & Django
- Full-Stack Web Development
- Secure Application Development

## 📄 License

This project is currently under development. License terms will be determined before public distribution.

---
**Screenshot** 
<img width="1080" height="2198" alt="15973" src="https://github.com/user-attachments/assets/9a6e70e3-bf05-4327-9e45-785c9c02086b" />

**DocVault – Your Documents. One Secure Place. 🔐**
