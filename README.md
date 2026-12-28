# VolunteerHub — Volunteer Management & Community Support Mobile App

**Course:** EEI3269 – Introduction to Mobile Application Design (Design Class 01–04)  
**Institution:** The Open University of Sri Lanka — Bachelor of Software Engineering Honors (Level 3)  
**Student Name:** K. M. G. S. Dilshan  
**Registration Number:** 225101151  
**Student ID (SID):** S26000865  
**Assigned Scenario:** Scenario 5 – Volunteer Management and Community Support  

---

## 1. Overview

**VolunteerHub** is a full cross-platform **React Native (Expo + TypeScript)** mobile application implementing **all 15 screens** from the Part 01 (Balsamiq low-fidelity) and Part 02 (Figma high-fidelity) wireframes 1-to-1 for **Scenario 5: Volunteer Management and Community Support**.

It connects volunteers, neighborhood residents, and verified NGOs across Sri Lanka with global reactive state (`VolunteerContext`), strict TypeScript navigation, reusable iOS-styled design-system components, live search/filtering, interactive map pins, shift registration, QR attendance passes, real-time messaging, SOS notifications, and verifiable service certificates.

---

## 2. All 15 Implemented Screens (1-to-1 Match with Balsamiq & Figma)

| # | Wireframe | Screen Component | Key Functionality |
|---|---|---|---|
| 01 | `01_Welcome` | `WelcomeScreen.tsx` | Brand hero, highlights linking to Explore/SOS/Certificates, Get Started, Login, Guest |
| 02 | `02_Login` | `LoginScreen.tsx` | Validated email/password, password toggle, Keep Signed In `Switch`, Forgot Password `Alert`, Apple/Google quick sign-in |
| 03 | `03_Sign_Up` | `SignupScreen.tsx` | `Volunteer` / `Organization / NGO` role segmented toggle, full form validation, terms `Switch` |
| 04 | `04_Profile_Setup` | `ProfileSetupScreen.tsx` | Avatar upload, district, interactive skill chips, weekly availability, SOS `Switch`, bio |
| 05 | `05_Dashboard` | `HomeScreen.tsx` | 9+ major RN components (`ScrollView`, `RefreshControl`, `TextInput`, `FlatList`, `Switch`, `ActivityIndicator`, `Alert`, `TouchableOpacity`, `FloatingTabBar`), impact stats |
| 06 | `06_Explore_Opportunities` | `ExploreScreen.tsx` | Search, `List View / Interactive Map` toggle, category chips, clickable Colombo map pins |
| 07 | `07_Opportunity_Details` | `OpportunityDetailsScreen.tsx` | Verified NGO hero banner, logistics, slot progress, Share, Message Coordinator, Join/QR Pass |
| 08 | `08_Post_Help_Request` | `PostHelpRequestScreen.tsx` | Help Request / Event mode toggle, category chips, SOS `Switch`, notes, publishes live to feed & schedule |
| 09 | `09_My_Activities` | `MyActivitiesScreen.tsx` | `Upcoming / Completed / Hosted` tabs, Dec 2026 calendar strip, QR Pass & Cancel confirmation |
| 10 | `10_Messages` | `MessagesScreen.tsx` | Search, `All / Event Groups / Coordinators` filter, live chat thread rows |
| 11 | `11_Notifications` | `NotificationsScreen.tsx` | Urgent SOS alert card, Mark All Read, deep-links to target screens |
| 12 | `12_Profile` | `ProfileScreen.tsx` | Profile hero, live stats, earned impact badges, verified skills, Certificate PDF, Edit Profile, Sign Out |
| 13 | `13_Chat_Conversation` | `ChatConversationScreen.tsx` | Event context banner, chat bubbles, quick-reply chips, working message composer |
| 14 | `14_QR_Attendance_Pass` | `QRAttendancePassScreen.tsx` | Apple Wallet-style shift pass with pure React Native `VectorQRCode` matrix |
| 15 | `15_Verified_Certificate` | `VerifiedCertificateScreen.tsx` | Official e-certificate with dynamic verified hours, Credential ID, Share/Save action |

---

## 3. Enterprise Folder Structure

```text
VolunteerHubApp/
├── App.tsx                              # Root SafeAreaProvider, VolunteerProvider & StatusBar
├── index.ts                             # Expo entry registration
├── package.json                         # Dependencies & npm scripts
├── tsconfig.json                        # Strict TypeScript configuration
└── src/
    ├── components/
    │   ├── AppButton.tsx                # Primary/secondary/urgent button with ActivityIndicator
    │   ├── FloatingTabBar.tsx           # 5-tab floating iOS capsule navigation bar
    │   ├── FormInputField.tsx           # Labeled TextInput with focus, validation & eye toggle
    │   ├── OpportunityCard.tsx          # Volunteer event card with progress bar & Join toggle
    │   ├── PostRequestModal.tsx         # Reusable quick-post modal component
    │   ├── RowCard.tsx                  # Messages & Notifications list card component
    │   ├── ScreenHeader.tsx             # Consistent iOS back header & large title bar
    │   ├── StatMetricCard.tsx           # Metric tile for hours, events, and badges
    │   └── VectorQRCode.tsx             # Cross-platform pure RN QR attendance matrix
    ├── context/
    │   └── VolunteerContext.tsx         # Global reactive state (profile, events, chat, alerts)
    ├── data/
    │   └── mockVolunteerData.ts         # Scenario 5 Sri Lankan volunteer dataset
    ├── navigation/
    │   └── AppNavigator.tsx             # React Navigation NativeStackNavigator (all 15 screens)
    ├── screens/                         # All 15 mobile UI screens (01–15)
    ├── theme/
    │   └── theme.ts                     # iOS design system tokens (colors, spacing, radii, shadows)
    └── types/
        └── navigation.ts                # Strictly typed route params & domain interfaces
```

---

## 4. Getting Started & Running Commands

```bash
# 1. Navigate into the project folder
cd VolunteerHubApp

# 2. Install dependencies
npm install

# 3. Start Expo development server (Expo Go / Android / iOS / Web)
npx expo start --clear

# Or launch directly in Web / Android:
npm run web
npm run android
```
