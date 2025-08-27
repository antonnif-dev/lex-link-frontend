import React, { useState, useEffect, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, ScrollView, Alert, Button } from 'react-native';
import apiClient from '../api/axios';
import { useNavigation, useIsFocused } from '@react-navigation/native';

type AdminViewMode = 'drafts' | 'awaitingPayment' | 'assignment' | 'approval' | 'inProgress' | 'withdrawals';

export default function AdminScreen({ navigation }: { navigation: any }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<AdminViewMode>('drafts');
  const isFocused = useIsFocused();

  useLayoutEffect(() => {
    navigation.setOptions({});
  }, [navigation]);

  const fetchAdminTasks = async () => {
    let endpoint = '/admin/diligences/drafts';
    if (viewMode === 'awaitingPayment') {
      endpoint = '/admin/diligences/awaiting-payment';
    } else if (viewMode === 'assignment') {
      endpoint = '/admin/diligences/pending';
    } else if (viewMode === 'approval') {
      endpoint = '/admin/diligences/pending-approval';
    } else if (viewMode === 'inProgress') {
      endpoint = '/admin/diligences/in-progress';
    } else if (viewMode === 'withdrawals') {
      endpoint = '/admin/withdrawals/pending';
    }

    try {
      setIsLoading(true);
      const response = await apiClient.get(endpoint);
      setItems(response.data);
    } catch (error) {
      console.error(`Erro ao buscar tarefas (${viewMode}):`, error);
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchAdminTasks();
    }
  }, [isFocused, viewMode]);

  const handleCompleteWithdrawal = async (withdrawalId: string) => {
    Alert.alert(
      "Confirmar Pagamento",
      "Você confirma que realizou a transferência manual para o parceiro?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sim, confirmo",
          onPress: async () => {
            try {
              await apiClient.patch(`/admin/withdrawals/${withdrawalId}/complete`);
              Alert.alert('Sucesso', 'Saque marcado como concluído. O saldo do parceiro foi atualizado.');
              fetchAdminTasks();
            } catch (error: any) {
              Alert.alert('Erro', error.response?.data?.message || 'Não foi possível concluir o saque.');
            }
          },
        },
      ]
    );
  };

  const renderDiligenceItem = ({ item }: { item: any }) => (
    <TouchableOpacity onPress={() => navigation.navigate('Diligências', { screen: 'DiligenceDetail', params: { diligenceId: item.id } })}>
      <View style={styles.itemContainer}>
        <Text style={styles.itemDescription}>{item.description}</Text>
        <Text style={styles.itemInfo}>Prazo: {new Date(item.deadline).toLocaleDateString('pt-BR')}</Text>
        <Text style={styles.itemInfo}>Local: {item.city?.name}, {item.city?.state?.uf}</Text>
        <Text style={styles.itemInfo}>Criado por: {item.createdBy?.companyProfile?.companyName}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderWithdrawalItem = ({ item }: { item: any }) => (
    <View style={styles.itemContainer}>
      <Text style={styles.itemDescription}>Solicitação de Saque</Text>
      <Text>Parceiro: {item.user?.partnerProfile?.fullName}</Text>
      <Text style={styles.itemValue}>Valor: R$ {item.amount ? item.amount.toFixed(2).replace('.', ',') : '0,00'}</Text>
      {item.bankAccountInfo && (
        <View style={styles.bankInfo}>
          <Text>Titular: {item.bankAccountInfo.accountHolderName}</Text>
          <Text>CPF/CNPJ: {item.bankAccountInfo.cpfCnpj}</Text>
          <Text>Banco: {item.bankAccountInfo.bankName}</Text>
          <Text>Agência: {item.bankAccountInfo.agency} / Conta: {item.bankAccountInfo.accountNumber}</Text>
          <Text>Tipo: {item.bankAccountInfo.accountType}</Text>
        </View>
      )}
      <Button title="Confirmar Pagamento" onPress={() => handleCompleteWithdrawal(item.id)} />
    </View>
  );

  const getTitle = () => {
    if (viewMode === 'drafts') return 'Diligências para Revisão';
    if (viewMode === 'awaitingPayment') return 'Aguardando Pagamento';
    if (viewMode === 'assignment') return 'Aguardando Atribuição';
    if (viewMode === 'approval') return 'Aguardando Aprovação Final';
    if (viewMode === 'withdrawals') return 'Saques Pendentes';
    return 'Painel do Admin';
  }

  return (
    <View style={styles.container}>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toggleContainer}>
          <TouchableOpacity style={[styles.toggleButton, viewMode === 'drafts' && styles.toggleButtonActive]} onPress={() => setViewMode('drafts')}><Text style={[styles.toggleText, viewMode === 'drafts' && styles.toggleTextActive]}>Revisão</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.toggleButton, viewMode === 'awaitingPayment' && styles.toggleButtonActive]} onPress={() => setViewMode('awaitingPayment')}><Text style={[styles.toggleText, viewMode === 'awaitingPayment' && styles.toggleTextActive]}>Pagamento</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.toggleButton, viewMode === 'assignment' && styles.toggleButtonActive]} onPress={() => setViewMode('assignment')}><Text style={[styles.toggleText, viewMode === 'assignment' && styles.toggleTextActive]}>Atribuir</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.toggleButton, viewMode === 'approval' && styles.toggleButtonActive]} onPress={() => setViewMode('approval')}><Text style={[styles.toggleText, viewMode === 'approval' && styles.toggleTextActive]}>Aprovar</Text></TouchableOpacity>
          <TouchableOpacity style={[styles.toggleButton, viewMode === 'withdrawals' && styles.toggleButtonActive]} onPress={() => setViewMode('withdrawals')}><Text style={[styles.toggleText, viewMode === 'withdrawals' && styles.toggleTextActive]}>Saques</Text></TouchableOpacity>
        </ScrollView>
      </View>
      <Text style={styles.title}>{getTitle()}</Text>
      {isLoading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={items}
          renderItem={viewMode === 'withdrawals' ? renderWithdrawalItem : renderDiligenceItem}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma tarefa nesta categoria.</Text>}
          onRefresh={fetchAdminTasks}
          refreshing={isLoading}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d6efd' },
  title: { fontSize: 22, fontWeight: 'bold', marginVertical: 15, textAlign: 'center' },
  itemContainer: { backgroundColor: '#fff', padding: 15, marginHorizontal: 10, marginVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: '#eee' },
  itemDescription: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  itemValue: { fontSize: 14, color: 'green', fontWeight: 'bold', marginTop: 5 },
  bankInfo: { marginTop: 10, marginBottom: 15, padding: 10, backgroundColor: '#f5f5f5', borderRadius: 5 },
  toggleContainer: { flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 10 },
  toggleButton: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 20, backgroundColor: '#e0e0e0', marginRight: 10 },
  toggleButtonActive: { backgroundColor: '#007bff' },
  toggleText: { fontWeight: 'bold', color: '#333' },
  toggleTextActive: { color: '#fff' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
  itemInfo: { fontSize: 14, color: '#666', marginTop: 5, },
});