import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import apiClient from '../api/axios';
import { useNavigation, useIsFocused } from '@react-navigation/native';

export default function AdminHistoryScreen() {
  const [completed, setCompleted] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();

  const fetchCompleted = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/admin/diligences/completed');
      setCompleted(response.data);
    } catch (error) {
      console.error('Erro ao buscar diligências concluídas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchCompleted();
    }
  }, [isFocused]);

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity onPress={() => navigation.navigate('Diligências', { screen: 'DiligenceDetail', params: { diligenceId: item.id } })}>
      <View style={styles.itemContainer}>
        <Text style={styles.itemDescription}>{item.description}</Text>
        <Text>Empresa: {item.createdBy?.companyProfile?.companyName}</Text>
        <Text>Parceiro: {item.assignedTo?.partnerProfile?.fullName}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Histórico de Diligências</Text>
      {isLoading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={completed}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text>Nenhuma diligência concluída encontrada.</Text>}
          onRefresh={fetchCompleted}
          refreshing={isLoading}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 40, paddingHorizontal: 10, backgroundColor: '#0d6efd' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  itemContainer: { backgroundColor: '#fff', padding: 15, marginVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: '#eee' },
  itemDescription: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
});