# VolunteerHub — Volunteer Management & Community Support Mobile App

**Course:** EEI3269 – Introduction to Mobile Application Design (Design Class 03 & 04)  
**Institution:** The Open University of Sri Lanka — Bachelor of Software Engineering Honors (Level 3)  
**Student Name:** K. M. G. S. Dilshan  
**Registration Number:** 225101151  
**Student ID (SID):** S26000865  
**Assigned Scenario:** Scenario 5 – Volunteer Management and Community Support  

---

## 1. Overview

**VolunteerHub** is a cross-platform React Native (Expo + TypeScript) mobile application designed for **Scenario 5: Volunteer Management and Community Support**. It connects individual volunteers, neighborhood residents, and verified NGOs across Sri Lanka to coordinate community initiatives, urgent disaster-relief SOS requests, and verified volunteer impact hours.

---

## 2. Implemented Screens & React Navigation Flow

All three user interfaces are linked via **React Navigation** (`@react-navigation/native` and `@react-navigation/native-stack`):

1. **Login Screen (`src/screens/LoginScreen.tsx`)**
   - Email & password authentication with show/hide password toggle and validation.
   - `Switch` for *"Keep me signed in"*, *"Forgot Password?"* `Alert`, Apple/Google quick sign-in, and navigation links to **Signup** and **Home**.
2. **Signup Screen (`src/screens/SignupScreen.tsx`)**
   - Role selector (`Volunteer` vs `Organization / NGO`), full name, email, Sri Lankan phone number, district, and password confirmation.
   - Multi-select skill & cause tags (`First Aid`, `IT & Coding`, `Food Relief`, `Youth Tutoring`, `Eco Clean-up`, `Logistics`) and community safety `Switch`.
3. **Home Page (`src/screens/HomeScreen.tsx`)**
   - Implements **9 major React Native components**:
     1. `ScrollView` with `RefreshControl` pull-to-refresh
     2. `TextInput` real-time search bar
     3. `FlatList` horizontal category filter chips
     4. `Switch` controls for Emergency Community SOS push alerts & Urgent SOS filtering
     5. `ActivityIndicator` during shift registration & feed sync
     6. `Alert` native confirmation dialogs + live status banner
     7. `Modal` bottom sheet for publishing new community help requests & viewing shift details
     8. `TouchableOpacity` tactile action buttons and floating iOS bottom navigation bar
     9. `SafeAreaView` & `StatusBar`

---

## 3. Enterprise Folder Structure

```text
VolunteerHubApp/
├── App.tsx                             # Root SafeAreaProvider & StatusBar entry
├── index.ts                            # Expo root component registration
├── package.json                        # Project dependencies & scripts
├── tsconfig.json                       # Strict TypeScript configuration
└── src/
    ├── components/
    │   ├── AppButton.tsx               # Reusable button with ActivityIndicator
    │   ├── FormInputField.tsx          # Labeled TextInput with validation & icon
    │   ├── OpportunityCard.tsx         # Volunteer event card with slot progress bar
    │   ├── PostRequestModal.tsx        # Modal form to publish community help requests
    │   └── StatMetricCard.tsx          # Verified hours, events, and badges metric tile
    ├── data/
    │   └── mockVolunteerData.ts        # Scenario 5 Sri Lankan volunteer dataset
    ├── navigation/
    │   └── AppNavigator.tsx            # React Navigation NativeStackNavigator
    ├── screens/
    │   ├── HomeScreen.tsx              # Home dashboard with 9+ major RN components
    │   ├── LoginScreen.tsx             # User login interface
    │   └── SignupScreen.tsx            # User & NGO registration interface
    ├── theme/
    │   └── theme.ts                    # iOS design tokens (colors, spacing, shadows)
    └── types/
        └── navigation.ts               # TypeScript navigation & domain models
```

---

## 4. Getting Started & Running Commands

```bash
# 1. Navigate to the project folder
cd VolunteerHubApp

# 2. Install dependencies
npm install

# 3. Start Expo development server (Expo Go / Android / iOS / Web)
npx expo start

# Or launch directly in browser / Android emulator:
npm run web
npm run android
```
