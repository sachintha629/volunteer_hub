import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SignupScreen } from '../screens/SignupScreen';
import { ProfileSetupScreen } from '../screens/ProfileSetupScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { OpportunityDetailsScreen } from '../screens/OpportunityDetailsScreen';
import { PostHelpRequestScreen } from '../screens/PostHelpRequestScreen';
import { MyActivitiesScreen } from '../screens/MyActivitiesScreen';
import { MessagesScreen } from '../screens/MessagesScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ChatConversationScreen } from '../screens/ChatConversationScreen';
import { QRAttendancePassScreen } from '../screens/QRAttendancePassScreen';
import { VerifiedCertificateScreen } from '../screens/VerifiedCertificateScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {/* Onboarding & Authentication (01–04) */}
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />

        {/* Core Volunteer Hub Flows (05–09) */}
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          name="Explore"
          component={ExploreScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          name="OpportunityDetails"
          component={OpportunityDetailsScreen}
        />
        <Stack.Screen
          name="PostHelpRequest"
          component={PostHelpRequestScreen}
        />
        <Stack.Screen
          name="MyActivities"
          component={MyActivitiesScreen}
          options={{ animation: 'fade' }}
        />

        {/* Communication, Alerts & Credentials (10–15) */}
        <Stack.Screen
          name="Messages"
          component={MessagesScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          name="ChatConversation"
          component={ChatConversationScreen}
        />
        <Stack.Screen
          name="QRAttendancePass"
          component={QRAttendancePassScreen}
        />
        <Stack.Screen
          name="VerifiedCertificate"
          component={VerifiedCertificateScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
