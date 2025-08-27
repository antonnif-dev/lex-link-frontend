import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert, Button } from 'react-native';
import apiClient from '../api/axios';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

type UserType = 'COMPANY' | 'PARTNER';

export default function UserManagementScreen() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userType, setUserType] = useState<UserType>('PARTNER');
  const isFocused = useIsFocused();

  const fetchUsers = async () => {
    const endpoint = userType === 'COMPANY' ? '/admin/users/companies' : '/admin/users/partners';
    try {
      setIsLoading(true);
      const response = await apiClient.get(endpoint);
      setUsers(response.data);
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchUsers();
    }
  }, [isFocused, userType]);

  const handleUpdateStatus = async (userId: string, newStatus: 'ACTIVE' | 'BLOCKED') => {
    try {
      await apiClient.patch(`/admin/users/${userId}/status`, { status: newStatus });
      Alert.alert('Sucesso', 'Status do usuário atualizado.');
      fetchUsers();
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível atualizar o status.');
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.itemContainer}>
      <Text style={styles.itemTitle}>{item.companyProfile?.companyName || item.partnerProfile?.fullName}</Text>
      <Text style={styles.itemSubtitle}>{item.username} - {item.email}</Text>
      
      {item.partnerProfile && (
        <View style={styles.partnerInfo}>
          <Text>OAB: {item.partnerProfile.oabNumber}</Text>
          <Text>
            Nota: {item.partnerProfile.averageRating.toFixed(1)} <Ionicons name="star" size={14} color="gold" />
          </Text>
        </View>
      )}

      <Text style={styles.statusText}>Status: <Text style={{fontWeight: 'bold'}}>{item.status}</Text></Text>
      
      <View style={styles.buttonRow}>
        {item.status !== 'ACTIVE' && (
          <Button title="Ativar" onPress={() => handleUpdateStatus(item.id, 'ACTIVE')} />
        )}
        {item.status !== 'BLOCKED' && (
          <Button title="Bloquear" onPress={() => handleUpdateStatus(item.id, 'BLOCKED')} color="#dc3545" />
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.toggleContainer}>
        <TouchableOpacity style={[styles.toggleButton, userType === 'PARTNER' && styles.toggleButtonActive]} onPress={() => setUserType('PARTNER')}>
          <Text style={[styles.toggleText, userType === 'PARTNER' && styles.toggleTextActive]}>Parceiros</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleButton, userType === 'COMPANY' && styles.toggleButtonActive]} onPress={() => setUserType('COMPANY')}>
          <Text style={[styles.toggleText, userType === 'COMPANY' && styles.toggleTextActive]}>Empresas</Text>
        </TouchableOpacity>
      </View>
      {isLoading ? (
        <ActivityIndicator size="large" style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={users}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhum usuário encontrado.</Text>}
          onRefresh={fetchUsers}
          refreshing={isLoading}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  toggleContainer: { flexDirection: 'row', padding: 10 },
  toggleButton: { flex: 1, padding: 12, alignItems: 'center', backgroundColor: '#e9ecef', borderRadius: 8 },
  toggleButtonActive: { backgroundColor: '#007bff' },
  toggleText: { fontWeight: 'bold', color: '#333' },
  toggleTextActive: { color: '#fff' },
  itemContainer: { backgroundColor: '#fff', padding: 15, marginHorizontal: 10, marginVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: '#eee' },
  itemTitle: { fontSize: 18, fontWeight: 'bold' },
  itemSubtitle: { fontSize: 14, color: '#6c757d' },
  partnerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statusText: {
    marginTop: 8,
  },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 15 },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
});