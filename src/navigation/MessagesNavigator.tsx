import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MessagesScreen from '../screens/MessagesScreen';
import ChatScreen from '../screens/ChatScreen';
import CreateConversationScreen from '../screens/CreateConversationScreen';

const Stack = createNativeStackNavigator();

export default function MessagesNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MessagesList"
        component={MessagesScreen}
        options={{ title: 'Minhas Conversas' }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ title: 'Conversa' }}
      />
      <Stack.Screen
        name="CreateConversation"
        component={CreateConversationScreen}
        options={{ title: 'Nova Conversa' }}
      />
    </Stack.Navigator>
  );
}