/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import ServiceDetailScreen from './src/screens/ServiceDetailScreen';


const Stack = createStackNavigator();


export default function App() {
return (
<NavigationContainer>
<Stack.Navigator initialRouteName="Login" screenOptions={{headerShown: false}}>
<Stack.Screen name="Login" component={LoginScreen} />
<Stack.Screen name="Dashboard" component={DashboardScreen} />
<Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} />
</Stack.Navigator>
</NavigationContainer>
);
}