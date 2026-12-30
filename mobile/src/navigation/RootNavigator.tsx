import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { TripProvider } from '../context/TripContext';

import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import AssignedTripsScreen from '../screens/AssignedTripsScreen';
import TripDetailsScreen from '../screens/TripDetailsScreen';
import LiveTripScreen from '../screens/LiveTripScreen';
import EmergencyReportScreen from '../screens/EmergencyReportScreen';
import TripAlertsScreen from '../screens/TripAlertsScreen';
import TripCompletionScreen from '../screens/TripCompletionScreen';
import TripHistoryScreen from '../screens/TripHistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AlertsScreen from '../screens/AlertsScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <TripProvider>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
        />

        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />

        <Stack.Screen
          name="Home"
          component={HomeScreen}
        />

        <Stack.Screen
          name="AssignedTrips"
          component={AssignedTripsScreen}
        />

        <Stack.Screen
          name="TripDetails"
          component={TripDetailsScreen}
        />

        <Stack.Screen
          name="LiveTrip"
          component={LiveTripScreen}
          options={{
            gestureEnabled: false,
            headerBackVisible: false,
          }}
        />

        <Stack.Screen
          name="EmergencyReport"
          component={EmergencyReportScreen}
        />

        <Stack.Screen
          name="TripAlerts"
          component={TripAlertsScreen}
        />

        <Stack.Screen
          name="TripCompletion"
          component={TripCompletionScreen}
          options={{
            gestureEnabled: false,
            headerBackVisible: false,
          }}
        />

        <Stack.Screen
          name="TripHistory"
          component={TripHistoryScreen}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
        />

        <Stack.Screen
          name="Alerts"
          component={AlertsScreen}
        />
      </Stack.Navigator>
    </TripProvider>
  );
}