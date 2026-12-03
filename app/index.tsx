import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QazaProvider } from '../src/context/QazaContext';
import { RootNavigator } from '../src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <QazaProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </QazaProvider>
    </SafeAreaProvider>
  );
}