import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import apiClient from '../api/axios';
import { useNavigation, useIsFocused } from '@react-navigation/native';

type ViewMode = 'available' | 'assigned' | 'history';

export default function PartnerDiligences() {
  const [diligences, setDiligences] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('available');
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();

  useEffect(() => {
    const fetchDiligences = async () => {
      let endpoint = '/diligences';
      if (viewMode === 'assigned') {
        endpoint = '/diligences/my-assigned';
      } else if (viewMode === 'history') {
        endpoint = '/diligences/my-history';
      }

      try {
        setIsLoading(true);
        const response = await apiClient.get(endpoint);
        setDiligences(response.data);
      } catch (error) {
        console.error('Erro ao buscar diligências:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (isFocused) {
      fetchDiligences();
    }
  }, [isFocused, viewMode]);

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('DiligenceDetail', { diligenceId: item.id })
      }
    >
      <View style={styles.itemContainer}>
        <Text style={styles.itemDescription}>{item.description}</Text>
        <Text style={styles.itemInfo}>Prazo: {new Date(item.deadline).toLocaleDateString('pt-BR')}</Text>
        <Text style={styles.itemInfo}>Local: {item.city?.name}, {item.city?.state?.uf}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.toggleContainer}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            viewMode === 'available' && styles.toggleButtonActive,
          ]}
          onPress={() => setViewMode('available')}
        >
          <Text
            style={[
              styles.toggleText,
              viewMode === 'available' && styles.toggleTextActive,
            ]}
          >
            Disponíveis
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            viewMode === 'assigned' && styles.toggleButtonActive,
          ]}
          onPress={() => setViewMode('assigned')}
        >
          <Text
            style={[
              styles.toggleText,
              viewMode === 'assigned' && styles.toggleTextActive,
            ]}
          >
            Minhas Tarefas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            viewMode === 'history' && styles.toggleButtonActive,
          ]}
          onPress={() => setViewMode('history')}
        >
          <Text
            style={[
              styles.toggleText,
              viewMode === 'history' && styles.toggleTextActive,
            ]}
          >
            Histórico
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={diligences}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nenhuma diligência encontrada.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  toggleContainer: {
    flexDirection: 'row',
    margin: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 8,
  },
  toggleButton: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleButtonActive: {
    backgroundColor: '#007bff',
  },
  toggleText: {
    fontWeight: 'bold',
    color: '#333',
  },
  toggleTextActive: {
    color: '#fff',
  },
  itemContainer: {
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#eee',
  },
  itemDescription: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  itemValue: {
    fontSize: 14,
    color: 'green',
    marginBottom: 5,
  },
  itemStatus: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  itemLocation: {
    fontSize: 12,
    color: '#666',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#666',
  },
  itemInfo: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
});