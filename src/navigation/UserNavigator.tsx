import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import UserManagementScreen from '../screens/UserManagementScreen';

const Stack = createNativeStackNavigator();

export default function UserNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="UserManagement"
        component={UserManagementScreen}
        options={{ title: 'Gerenciar Usuários' }}
      />
    </Stack.Navigator>
  );
}