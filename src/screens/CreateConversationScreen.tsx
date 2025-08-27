import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert } from 'react-native';
import apiClient from '../api/axios';

export default function CreateConversationScreen({ navigation }: { navigation: any }) {
  const [content, setContent] = useState('');

  const handleSend = async () => {
    if (content.trim().length < 5) {
      Alert.alert('Erro', 'Sua mensagem precisa ter pelo menos 5 caracteres.');
      return;
    }
    try {
      const response = await apiClient.post('/messaging/conversations', { content });
      const newConversation = response.data;
      navigation.replace('Chat', { conversationId: newConversation.id });
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível iniciar a conversa.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Sua Mensagem para a Administração</Text>
      <TextInput
        style={styles.input}
        placeholder="Digite sua dúvida ou solicitação aqui..."
        value={content}
        onChangeText={setContent}
        multiline
        numberOfLines={8}
      />
      <Button title="Enviar Mensagem" onPress={handleSend} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 20,
    textAlignVertical: 'top',
    height: 200,
  },
});