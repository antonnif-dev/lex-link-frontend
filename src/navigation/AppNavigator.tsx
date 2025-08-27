import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../AuthContext';

import DiligencesNavigator from './DiligencesNavigator';
import MessagesNavigator from './MessagesNavigator';
import WalletScreen from '../screens/WalletScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AdminNavigator from './AdminNavigator';
import UserNavigator from './UserNavigator';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  const { user } = useContext(AuthContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Diligências') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'Mensagens') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Carteira') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'Perfil') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          } else if (route.name === 'Admin') {
            iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
          } else if (route.name === 'Usuários') {
            iconName = focused ? 'people' : 'people-outline';
          } else {
            iconName = 'alert-circle';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007bff',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Diligências" component={DiligencesNavigator} />
      <Tab.Screen name="Mensagens" component={MessagesNavigator} />
      
      {user?.role === 'PARTNER' && (
        <Tab.Screen name="Carteira" component={WalletScreen} />
      )}
      
      {user?.role === 'ADMIN' && (
        <>
          <Tab.Screen name="Admin" component={AdminNavigator} />
          <Tab.Screen name="Usuários" component={UserNavigator} />
        </>
      )}
      
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}