import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { enableScreens } from 'react-native-screens';
import { SessionsListScreen } from '../pages/sessions-list/ui/SessionsListScreen';
import { SessionDetailScreen } from '../pages/session-detail/ui/SessionDetailScreen';

enableScreens();

const Stack = createNativeStackNavigator();

const RootNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen name="Sessions" component={SessionsListScreen} options={{ title: 'Sessions' }} />
    <Stack.Screen name="SessionDetail" component={SessionDetailScreen} options={{ title: 'Session' }} />
  </Stack.Navigator>
);

const App = () => {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
