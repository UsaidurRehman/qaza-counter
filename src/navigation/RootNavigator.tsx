import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { InitialSetupScreen } from '../screens/InitialSetupScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { PrayerDetailScreen } from '../screens/PrayerDetailScreen';
import { ReminderSettingsScreen } from '../screens/ReminderSettingsScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { LIGHT_COLORS } from '../theme/colors';
import { MainTabNavigator } from './MainTabNavigator';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerStyle: {
          backgroundColor: LIGHT_COLORS.surface,
        },
        headerTintColor: LIGHT_COLORS.textPrimary,
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ title: 'Welcome' }} />
      <Stack.Screen
        name="InitialSetup"
        component={InitialSetupScreen}
        options={{ title: 'Qaza Setup' }}
      />
      <Stack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PrayerDetail"
        component={PrayerDetailScreen}
        options={({ route }) => ({ title: `${route.params.prayer} Counter` })}
      />
      <Stack.Screen
        name="ReminderSettings"
        component={ReminderSettingsScreen}
        options={{ title: 'Reminders' }}
      />
    </Stack.Navigator>
  );
}