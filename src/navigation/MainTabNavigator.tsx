import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useQaza } from '../context/QazaContext';
import { AppSettingsScreen } from '../screens/AppSettingsScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { PrayerHistoryScreen } from '../screens/PrayerHistoryScreen';
import { StatisticsScreen } from '../screens/StatisticsScreen';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const { colors } = useQaza();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.textPrimary,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'PrayerHistory') {
            iconName = focused ? 'time' : 'time-outline';
          } else if (route.name === 'Statistics') {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          } else if (route.name === 'AppSettings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="PrayerHistory" component={PrayerHistoryScreen} options={{ title: 'History' }} />
      <Tab.Screen name="Statistics" component={StatisticsScreen} options={{ title: 'Stats' }} />
      <Tab.Screen name="AppSettings" component={AppSettingsScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}