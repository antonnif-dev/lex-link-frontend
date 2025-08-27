import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button, Modal, TextInput, Alert, ScrollView, FlatList } from 'react-native';
import apiClient from '../api/axios';
import { AuthContext } from '../AuthContext';
import { useIsFocused } from '@react-navigation/native';

export default function WalletScreen() {
  const [wallet, setWallet] = useState<any>(null);
  const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  const { user } = useContext(AuthContext);
  const isFocused = useIsFocused();

  const [amount, setAmount] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [bankName, setBankName] = useState('');
  const [agency, setAgency] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountType, setAccountType] = useState('');

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const walletResponse = await apiClient.get('/wallet/my');
      setWallet(walletResponse.data);

      if (user?.role === 'ADMIN') {
        const withdrawalsResponse = await apiClient.get('/admin/withdrawals/pending');
        setPendingWithdrawals(withdrawalsResponse.data);
      }
    } catch (error) {
      console.error('Erro ao buscar dados da carteira:', error);
      setWallet(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused && user) {
      if (user.role === 'PARTNER' || user.role === 'ADMIN') {
        fetchData();
      } else {
        setIsLoading(false);
      }
    }
  }, [isFocused, user]);

  const handleRequestWithdrawal = async () => {
    try {
      const payload = {
        amount: parseFloat(amount) || 0,
        bankAccountInfo: { accountHolderName, cpfCnpj, bankName, agency, accountNumber, accountType },
      };
      await apiClient.post('/withdrawals', payload);
      Alert.alert('Sucesso', 'Sua solicitação de saque foi enviada para o administrador.');
      setIsModalVisible(false);
      fetchData();
    } catch (error: any) {
      let displayMessage = 'Não foi possível solicitar o saque.';
      if (error.response?.data?.message) {
        const serverMessage = error.response.data.message;
        if (Array.isArray(serverMessage)) {
          displayMessage = serverMessage.join('\n');
        } else {
          displayMessage = serverMessage;
        }
      }
      Alert.alert('Erro', displayMessage);
    }
  };
  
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
              Alert.alert('Sucesso', 'Saque marcado como concluído.');
              fetchData();
            } catch (error: any) {
              Alert.alert('Erro', error.response?.data?.message || 'Não foi possível concluir o saque.');
            }
          },
        },
      ]
    );
  };
  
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

  if (isLoading) {
    return ( <View style={styles.containerCentered}><ActivityIndicator size="large" /></View> );
  }

  if (user?.role === 'COMPANY') {
    return (
      <View style={styles.containerCentered}>
        <Text style={styles.infoText}>A funcionalidade de carteira não se aplica ao seu perfil.</Text>
      </View>
    );
  }

  return (
    <View style={{flex: 1}}>
      <FlatList
        data={user?.role === 'ADMIN' ? pendingWithdrawals : []}
        renderItem={renderWithdrawalItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <View style={styles.balanceContainer}>
              <Text style={styles.label}>Saldo Disponível</Text>
              <Text style={styles.balance}>R$ {wallet ? wallet.balance.toFixed(2).replace('.', ',') : '0,00'}</Text>
              {user?.role === 'PARTNER' && (
                <View style={styles.buttonContainer}>
                  <Button title="Solicitar Saque" onPress={() => setIsModalVisible(true)} />
                </View>
              )}
            </View>
            {user?.role === 'ADMIN' && pendingWithdrawals.length > 0 && (
              <Text style={styles.sectionTitle}>Solicitações de Saque Pendentes</Text>
            )}
          </>
        }
        ListEmptyComponent={user?.role === 'ADMIN' ? <Text style={styles.emptyText}>Nenhuma solicitação de saque pendente.</Text> : null}
      />

      <Modal visible={isModalVisible} animationType="slide" onRequestClose={() => setIsModalVisible(false)}>
        <ScrollView contentContainerStyle={styles.modalContainer}>
          <Text style={styles.modalTitle}>Solicitar Saque</Text>
          <TextInput style={styles.input} placeholder="Valor do Saque (Ex: 50.00)" value={amount} onChangeText={setAmount} keyboardType="numeric" />
          <TextInput style={styles.input} placeholder="Nome Completo do Titular" value={accountHolderName} onChangeText={setAccountHolderName} />
          <TextInput style={styles.input} placeholder="CPF/CNPJ do Titular" value={cpfCnpj} onChangeText={setCpfCnpj} />
          <TextInput style={styles.input} placeholder="Nome do Banco" value={bankName} onChangeText={setBankName} />
          <TextInput style={styles.input} placeholder="Agência" value={agency} onChangeText={setAgency} />
          <TextInput style={styles.input} placeholder="Número da Conta com dígito" value={accountNumber} onChangeText={setAccountNumber} />
          <TextInput style={styles.input} placeholder="Tipo de Conta (Corrente, Poupança, PIX)" value={accountType} onChangeText={setAccountType} />
          <View style={styles.modalButtonContainer}>
            <Button title="Confirmar Solicitação" onPress={handleRequestWithdrawal} />
            <Button title="Cancelar" onPress={() => setIsModalVisible(false)} color="gray" />
          </View>
        </ScrollView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  balanceContainer: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  containerCentered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 18, color: '#666', textAlign: 'center' },
  balance: { fontSize: 48, fontWeight: 'bold', color: '#007bff', marginTop: 10, textAlign: 'center' },
  buttonContainer: { marginTop: 30, marginBottom: 10 },
  infoText: { fontSize: 16, textAlign: 'center', color: '#666' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 20, marginBottom: 10, textAlign: 'center', borderTopWidth: 1, borderTopColor: '#ccc', paddingTop: 20, marginHorizontal: 10 },
  itemContainer: { backgroundColor: '#fff', padding: 15, marginHorizontal: 10, marginVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: '#eee' },
  itemDescription: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  itemValue: { fontSize: 14, color: 'green', fontWeight: 'bold', marginTop: 5 },
  bankInfo: { marginTop: 10, marginBottom: 15, padding: 10, backgroundColor: '#f5f5f5', borderRadius: 5 },
  modalContainer: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  modalTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { width: '100%', borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 15, borderRadius: 5 },
  modalButtonContainer: { marginTop: 10 },
  emptyText: { textAlign: 'center', fontSize: 16, color: '#666' },
});