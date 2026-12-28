import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { VolunteerProvider } from './src/context/VolunteerContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <VolunteerProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </VolunteerProvider>
    </SafeAreaProvider>
  );
}
