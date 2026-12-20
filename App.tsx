import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStateProvider } from './src/context/AppStateContext';
import { FeedbackProvider } from './src/context/FeedbackContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <FeedbackProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </FeedbackProvider>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
