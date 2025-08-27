import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Button, Alert, TextInput } from 'react-native';
import apiClient from '../api/axios';
import { Picker } from '@react-native-picker/picker';

export default function AdminStartConversationScreen({ navigation }: { navigation: any }) {
  const [userType, setUserType] = useState<'COMPANY' | 'PARTNER'>('COMPANY');
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      const endpoint = userType === 'COMPANY' ? '/admin/users/companies' : '/admin/users/partners';
      try {
        const response = await apiClient.get(endpoint);
        setUsers(response.data);
        if (response.data.length > 0) {
          setSelectedUserId(response.data[0].id);
        }
      } catch (error) {
        console.error('Erro ao buscar usuários', error);
      }
    };
    fetchUsers();
  }, [userType]);

  const handleSend = async () => {
    try {
      const response = await apiClient.post('/admin/conversations/start', {
        participantId: selectedUserId,
        content,
      });
      Alert.alert('Sucesso', 'Conversa iniciada!', [
        { text: 'OK', onPress: () => navigation.replace('Chat', { conversationId: response.data.id }) },
      ]);
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível iniciar a conversa.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Tipo de Usuário</Text>
      <Picker selectedValue={userType} onValueChange={(itemValue) => setUserType(itemValue)}>
        <Picker.Item label="Empresa" value="COMPANY" />
        <Picker.Item label="Parceiro" value="PARTNER" />
      </Picker>

      <Text style={styles.label}>Selecione o Usuário</Text>
      <Picker selectedValue={selectedUserId} onValueChange={(itemValue) => setSelectedUserId(itemValue)}>
        {users.map((user: any) => (
          <Picker.Item
            key={user.id}
            label={user.companyProfile?.companyName || user.partnerProfile?.fullName || user.username}
            value={user.id}
          />
        ))}
      </Picker>

      <Text style={styles.label}>Mensagem Inicial</Text>
      <TextInput style={styles.input} value={content} onChangeText={setContent} multiline placeholder="Digite sua mensagem aqui..." />

      <Button title="Enviar Mensagem e Iniciar Conversa" onPress={handleSend} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 5, marginBottom: 20, height: 120, textAlignVertical: 'top' },
});