import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AdminScreen from '../screens/AdminScreen';
import AdminStartConversationScreen from '../screens/AdminStartConversationScreen';
import UserManagementScreen from '../screens/UserManagementScreen';

const Stack = createNativeStackNavigator();

export default function AdminNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="AdminHome"
        component={AdminScreen}
        options={{ title: 'Painel do Admin' }}
      />
      <Stack.Screen
        name="AdminStartConversation"
        component={AdminStartConversationScreen}
        options={{ title: 'Nova Conversa' }}
      />
      <Stack.Screen
        name="UserManagement"
        component={UserManagementScreen}
        options={{ title: 'Gerenciar Usuários' }}
      />
    </Stack.Navigator>
  );
}