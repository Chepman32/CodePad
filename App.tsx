import React, { useEffect } from 'react';
import { StatusBar, LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-gesture-handler';
import 'react-native-get-random-values';
import { AppNavigator } from '@navigation/AppNavigator';
import { useSettingsStore } from '@stores/settingsStore';
import { useIAPStore } from '@stores/iapStore';

// Ignore specific warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
]);

const App: React.FC = () => {
  const { loadSettings } = useSettingsStore();
  const { initializeIAP } = useIAPStore();

  useEffect(() => {
    // Initialize app
    const init = async () => {
      await loadSettings();
      await initializeIAP();
    };

    init();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <AppNavigator />
    </SafeAreaProvider>
  );
};

export default App;
