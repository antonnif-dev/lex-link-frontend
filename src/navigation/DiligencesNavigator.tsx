import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import DiligencesScreen from '../screens/DiligencesScreen';
import CreateDiligenceScreen from '../screens/CreateDiligenceScreen';
import DiligenceDetailScreen from '../screens/DiligenceDetailScreen';
import CompleteDiligenceScreen from '../screens/CompleteDiligenceScreen';
import RateDiligenceScreen from '../screens/RateDiligenceScreen';
import EditDiligenceScreen from '../screens/EditDiligenceScreen';

const Stack = createNativeStackNavigator();

export default function DiligencesNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="DiligencesList" component={DiligencesScreen} options={{ title: 'Diligências' }} />
      <Stack.Screen name="CreateDiligence" component={CreateDiligenceScreen} options={{ title: 'Criar Nova Diligência' }} />
      <Stack.Screen name="DiligenceDetail" component={DiligenceDetailScreen} options={{ title: 'Detalhes da Diligência' }} />
      <Stack.Screen name="CompleteDiligence" component={CompleteDiligenceScreen} options={{ title: 'Finalizar Diligência' }} />
      <Stack.Screen name="RateDiligence" component={RateDiligenceScreen} options={{ title: 'Avaliar Serviço' }} />
      <Stack.Screen name="EditDiligence" component={EditDiligenceScreen} options={{ title: 'Editar Diligência' }} />
    </Stack.Navigator>
  );
}