import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, JSX, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import 'react-native-gesture-handler';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DashboardScreen from './src/screens/DashboardScreen';
import LoginScreen from './src/screens/LoginScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ServiceDetailScreen from './src/screens/ServiceDetailScreen';

// storage keys
const TOKEN_KEY = 'oro24_token';
const PROFILE_KEY = 'oro24_profile';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Auth context type: matches the functions we will provide.
 */
export type AuthContextType = {
  user: any | null;
  /**
   * signIn can accept either:
   * - a raw response object from login helper (with token/profile inside)
   * - or explicit (token, profile) args.
   */
  signIn: (tokenOrRaw?: any, profileObj?: any) => Promise<void>;
  signOut: () => Promise<void>;
};

/**
 * Provide a typed AuthContext with default no-op implementations.
 * This default value satisfies TS when components import the context before provider mount.
 */
export const AuthContext = createContext<AuthContextType>({
  user: null,
  signIn: async () => { },
  signOut: async () => { },
});

/**
 *  MainTabs component updated to use useSafeAreaInsets
 */
function MainTabs() {
  // 1. Get the bottom inset (safe area height at the bottom)
  const insets = useSafeAreaInsets();
  const bottomInset = insets.bottom;

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#b08a2f',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          height: 60 + bottomInset, // 2. Add bottomInset to the base height
          backgroundColor: '#fff',
          borderTopColor: '#eee',
          borderTopWidth: 1,
          paddingBottom: bottomInset + 12, paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <Tab.Screen
        name="Home"
        component={DashboardScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-outline" color={color} size={size ?? 22} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-circle-outline" color={color} size={size ?? 22} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App(): JSX.Element {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any | null>(null);

  useEffect(() => {
    (async function restore() {
      try {
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        const profileJson = await AsyncStorage.getItem(PROFILE_KEY);
        const profile = profileJson ? JSON.parse(profileJson) : null;

        if (token) {
          setUser(profile ?? { token });
        } else {
          setUser(null);
        }
      } catch (err) {
        console.warn('Failed to restore auth state', err);
        setUser(null);
      } finally {
        setTimeout(() => setIsLoading(false), 250);
      }
    })();
  }, []);

  const authContext = useMemo<AuthContextType>(
    () => ({
      user,
      signIn: async (tokenOrRaw?: any, profileObj?: any) => {
        try {
          const token =
            typeof tokenOrRaw === 'string'
              ? tokenOrRaw
              : tokenOrRaw?.token ?? (tokenOrRaw && typeof tokenOrRaw === 'object' ? tokenOrRaw.token : null);

          const profile =
            profileObj ?? tokenOrRaw?.profile ?? tokenOrRaw?.data ?? (tokenOrRaw && tokenOrRaw.data ? tokenOrRaw.data : null);

          if (token) {
            // store raw token string
            await AsyncStorage.setItem(TOKEN_KEY, token);
          } else if (tokenOrRaw) {
            // fallback: store stringified raw object
            await AsyncStorage.setItem(TOKEN_KEY, JSON.stringify(tokenOrRaw));
          }

          if (profile) {
            await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
          }

          setUser(profile ?? (token ? { token } : null));
        } catch (err) {
          console.warn('signIn error', err);
          throw err;
        }
      },

      signOut: async () => {
        try {
          await AsyncStorage.removeItem(TOKEN_KEY);
          await AsyncStorage.removeItem(PROFILE_KEY);
        } catch (err) {
          console.warn('signOut error', err);
        } finally {
          setUser(null);
        }
      },
    }),
    [user],
  );

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={authContext}>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user ? (
            <>
              <Stack.Screen name="Main" component={MainTabs} />
              <Stack.Screen
                name="ServiceDetail"
                component={ServiceDetailScreen}
                options={{
                  headerShown: true,
                  title: 'Service Detail',
                }}
              />
            </>
          ) : (
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}