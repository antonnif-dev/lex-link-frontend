import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Button,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import apiClient from '../api/axios';
import { useNavigation, useIsFocused } from '@react-navigation/native';

const API_URL = 'https://44b829aacc9b.ngrok-free.app';

type ViewMode = 'pending' | 'inProgress' | 'history';

export default function CompanyDiligences() {
  const [allDiligences, setAllDiligences] = useState<any[]>([]);
  const [filteredDiligences, setFilteredDiligences] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('pending');
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();

  const fetchMyDiligences = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/diligences/my');
      setAllDiligences(response.data);
    } catch (error) {
      console.error('Erro ao buscar minhas diligências:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchMyDiligences();
    }
  }, [isFocused]);

  useEffect(() => {
    let data: any[] = [];
    if (viewMode === 'pending') {
      data = allDiligences.filter(
        (d: any) => d.status !== 'IN_PROGRESS' && d.status !== 'COMPLETED' && d.status !== 'CANCELED'
      );
    } else if (viewMode === 'inProgress') {
      data = allDiligences.filter((d: any) => d.status === 'IN_PROGRESS');
    } else if (viewMode === 'history') {
      data = allDiligences.filter(
        (d: any) => d.status === 'COMPLETED' || d.status === 'CANCELED'
      );
    }
    setFilteredDiligences(data);
  }, [viewMode, allDiligences]);

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity onPress={() => navigation.navigate('DiligenceDetail', { diligenceId: item.id })}>
      <View style={styles.itemContainer}>
        <Text style={styles.itemDescription}>{item.description}</Text>
        <Text style={styles.itemInfo}>Prazo: {new Date(item.deadline).toLocaleDateString('pt-BR')}</Text>
        <Text style={styles.itemInfo}>Local: {item.city?.name}, {item.city?.state?.uf}</Text>

        {item.assignedTo && item.assignedTo.partnerProfile && (
          <View style={styles.partnerInfoContainer}>
            <Image
              source={
                item.assignedTo.partnerProfile.profilePicturePath
                  ? { uri: `${API_URL}/${item.assignedTo.partnerProfile.profilePicturePath.replace(/\\/g, '/')}` }
                  : require('../../assets/default-avatar.png')
              }
              style={styles.partnerImage}
            />
            <View>
              <Text style={styles.partnerLabel}>Parceiro Responsável:</Text>
              <Text style={styles.partnerName}>{item.assignedTo.partnerProfile.fullName}</Text>
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (isLoading && allDiligences.length === 0) {
    return (
      <View style={styles.containerCentered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Button
        title="Criar Nova Diligência"
        onPress={() => navigation.navigate('CreateDiligence')}
      />

      <View style={styles.toggleContainer}>
        <TouchableOpacity style={[styles.toggleButton, viewMode === 'pending' && styles.toggleButtonActive]} onPress={() => setViewMode('pending')}>
          <Text style={[styles.toggleText, viewMode === 'pending' && styles.toggleTextActive]}>Pendentes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleButton, viewMode === 'inProgress' && styles.toggleButtonActive]} onPress={() => setViewMode('inProgress')}>
          <Text style={[styles.toggleText, viewMode === 'inProgress' && styles.toggleTextActive]}>Em Andamento</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggleButton, viewMode === 'history' && styles.toggleButtonActive]} onPress={() => setViewMode('history')}>
          <Text style={[styles.toggleText, viewMode === 'history' && styles.toggleTextActive]}>Histórico</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredDiligences}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhuma diligência nesta categoria.</Text>
        }
        onRefresh={fetchMyDiligences}
        refreshing={isLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  containerCentered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  toggleContainer: { flexDirection: 'row', marginVertical: 10, backgroundColor: '#e0e0e0', borderRadius: 8 },
  toggleButton: { flex: 1, padding: 10, alignItems: 'center', borderRadius: 8 },
  toggleButtonActive: { backgroundColor: '#007bff' },
  toggleText: { fontWeight: 'bold', color: '#333' },
  toggleTextActive: { color: '#fff' },
  itemContainer: { backgroundColor: '#fff', padding: 15, marginVertical: 5, borderRadius: 5, borderWidth: 1, borderColor: '#eee' },
  itemDescription: { fontSize: 16, fontWeight: 'bold' },
  itemStatus: { fontSize: 14, color: '#666', marginTop: 5, fontStyle: 'italic' },
  partnerInfoContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  partnerImage: { width: 40, height: 40, borderRadius: 20, marginRight: 10, backgroundColor: '#e9ecef' },
  partnerLabel: { fontSize: 12, color: '#666' },
  partnerName: { fontSize: 14, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
  itemInfo: { fontSize: 14, color: '#666', marginTop: 5, },
});