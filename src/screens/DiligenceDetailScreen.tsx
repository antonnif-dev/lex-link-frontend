import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Button, Alert, ScrollView, Modal, TouchableOpacity, Linking, Image, TextInput } from 'react-native';
import { AuthContext } from '../AuthContext';
import { WebView } from 'react-native-webview';
import * as DocumentPicker from 'expo-document-picker';
import apiClient from '../api/axios';

const API_URL = 'https://44b829aacc9b.ngrok-free.app';

export default function DiligenceDetailScreen({ route, navigation }: { route: any, navigation: any }) {
  const { diligenceId } = route.params;
  const { user } = useContext(AuthContext);
  const [diligence, setDiligence] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isAssignModalVisible, setAssignModalVisible] = useState(false);
  const [isImageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const [isPdfModalVisible, setPdfModalVisible] = useState(false);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState('');
  
  const [isApproveModalVisible, setApproveModalVisible] = useState(false);
  const [qrCodeFile, setQrCodeFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [paymentInstructions, setPaymentInstructions] = useState('');

  const fetchDiligence = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get(`/diligences/${diligenceId}`);
      setDiligence(response.data);
    } catch (error) {
      console.error('Erro ao buscar detalhes da diligência:', error);
      Alert.alert('Erro', 'Não foi possível carregar os detalhes.');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchDiligence();
    });
    return unsubscribe;
  }, [navigation]);

  const handlePickQrCode = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'image/*' });
      if (!result.canceled) {
        setQrCodeFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
    }
  };

  const handleApproveAndSendPayment = async () => {
    if (!qrCodeFile) {
      Alert.alert('Erro', 'Por favor, anexe a imagem do QR Code.');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: qrCodeFile.uri,
        name: qrCodeFile.name,
        type: qrCodeFile.mimeType,
      } as any);

      const uploadResponse = await apiClient.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      const payload = {
        qrCodeImagePath: uploadResponse.data.path,
        paymentInstructions: paymentInstructions,
      };

      await apiClient.patch(`/admin/diligences/${diligenceId}/approve-draft`, payload);
      Alert.alert('Sucesso', 'Diligência aprovada e cobrança enviada.', [{ text: 'OK', onPress: fetchDiligence }]);
      setApproveModalVisible(false);
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível aprovar a diligência.');
    }
  };

  const handleConfirmPayment = async () => {
    try {
      await apiClient.patch(`/admin/diligences/${diligenceId}/confirm-payment`);
      Alert.alert('Sucesso', 'Pagamento confirmado! A diligência está agora disponível para parceiros.', [{ text: 'OK', onPress: fetchDiligence }]);
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível confirmar o pagamento.');
    }
  };
  
  const handleGenericAction = async (method: 'patch' | 'post', endpoint: string, successMessage: string, errorMessage: string, body = {}) => {
    try {
      await apiClient[method](endpoint, body);
      Alert.alert('Sucesso!', successMessage, [{ text: 'OK', onPress: fetchDiligence }]);
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || errorMessage);
    }
  };

  const handleAssign = async (partnerId: string) => {
    try {
      await apiClient.patch(`/admin/diligences/${diligenceId}/assign`, { partnerId });
      Alert.alert('Sucesso!', 'Parceiro atribuído com sucesso.', [{ text: 'OK', onPress: fetchDiligence }]);
      setAssignModalVisible(false);
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível atribuir o parceiro.');
    }
  };

  const handleOpenFile = (file: any) => {
    const publicFileUrl = `${API_URL}/${file.path.replace(/\\/g, '/')}`;
    
    if (file.mimetype.startsWith('image/')) {
      setSelectedImageUrl(publicFileUrl);
      setImageModalVisible(true);
    } else if (file.mimetype === 'application/pdf') {
      const googleDocsUrl = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(publicFileUrl)}`;
      setSelectedPdfUrl(googleDocsUrl);
      setPdfModalVisible(true);
    } else {
      Linking.openURL(publicFileUrl).catch(err => console.error("Couldn't load page", err));
    }
  };
  
  const renderActionButtons = () => {
    if (!user || !diligence) return null;
    const { role, sub: userId } = user;
    const { status, createdById, assignedToId, rating, interestedPartners } = diligence;

    if (role === 'ADMIN') {
      if (status === 'DRAFT') return <Button title="Aprovar e Enviar Cobrança" onPress={() => setApproveModalVisible(true)} />;
      if (status === 'AWAITING_PAYMENT') return <Button title="Confirmar Recebimento do Pagamento" onPress={handleConfirmPayment} />;
      if (status === 'AWAITING_ASSIGNMENT') return <Button title="Ver Interessados e Atribuir" onPress={() => setAssignModalVisible(true)} />;
      if (status === 'PENDING_APPROVAL') return <Button title="Aprovar Finalização" onPress={() => handleGenericAction('patch', `/admin/diligences/${diligenceId}/approve`, 'Diligência concluída e pagamento liberado.', 'Erro ao aprovar.')} />;
    }
    if (role === 'COMPANY' && createdById === userId) {
      if (status === 'COMPLETED' && rating === null) return <Button title="Avaliar Serviço" onPress={() => navigation.navigate('RateDiligence', { diligenceId })} />;
    }
    if (role === 'PARTNER') {
      const alreadyInterested = interestedPartners.some((p: any) => p.id === userId);
      if ((status === 'PENDING' || status === 'AWAITING_ASSIGNMENT') && !alreadyInterested) return <Button title="Manifestar Interesse" onPress={() => handleGenericAction('post', `/diligences/${diligenceId}/interest`, 'Interesse manifestado com sucesso.', 'Erro ao manifestar interesse.')} />;
      if (status === 'IN_PROGRESS' && assignedToId === userId) return <Button title="Finalizar Tarefa" onPress={() => navigation.navigate('CompleteDiligence', { diligenceId })} />;
    }
    return null;
  };
  
  if (isLoading) return <ActivityIndicator size="large" style={{ flex: 1, justifyContent: 'center' }} />;
  if (!diligence) return <Text style={{textAlign: 'center', marginTop: 20}}>Diligência não encontrada.</Text>;

  const companyAttachments = diligence.attachments?.filter((file: any) => file.uploader?.role === 'COMPANY') || [];
  const partnerAttachments = diligence.attachments?.filter((file: any) => file.uploader?.role === 'PARTNER') || [];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Detalhes da Diligência</Text>
      
      <View style={styles.detailBox}>
        <Text style={styles.sectionTitle}>Sobre o Serviço</Text>
        <Text style={styles.detailRow}><Text style={styles.detailLabel}>Valor:</Text> R$ {diligence.value.toFixed(2)}</Text>
        <Text style={styles.detailRow}><Text style={styles.detailLabel}>Local:</Text> {diligence.city?.name}, {diligence.city?.state?.uf}</Text>
        <Text style={styles.detailRow}><Text style={styles.detailLabel}>Complemento:</Text> {diligence.addressComplement || 'N/A'}</Text>
        <Text style={styles.detailRow}><Text style={styles.detailLabel}>Prazo:</Text> {new Date(diligence.deadline).toLocaleDateString('pt-BR')}</Text>
        <Text style={styles.detailRow}><Text style={styles.detailLabel}>Categoria:</Text> {diligence.category?.name}</Text>
        <Text style={styles.detailRow}><Text style={styles.detailLabel}>Descrição:</Text> {diligence.description}</Text>
      </View>

      <View style={styles.detailBox}>
        <Text style={styles.sectionTitle}>Sobre a Empresa Contratante</Text>
        <Text style={styles.detailRow}><Text style={styles.detailLabel}>Nome:</Text> {diligence.createdBy?.companyProfile?.companyName}</Text>
      </View>

      {diligence.status === 'AWAITING_PAYMENT' && (
        <View style={styles.paymentBox}>
          <Text style={styles.paymentTitle}>Instruções de Pagamento</Text>
          {diligence.qrCodeImagePath && (
            <Image source={{ uri: `${API_URL}/${diligence.qrCodeImagePath.replace(/\\/g, '/')}` }} style={styles.qrCodeImage} />
          )}
          {diligence.paymentInstructions && (
            <Text style={styles.paymentText}>{diligence.paymentInstructions}</Text>
          )}
        </View>
      )}

      {companyAttachments.length > 0 && (
        <View style={styles.attachmentBox}>
          <Text style={styles.detailLabel}>Anexos da Empresa:</Text>
          {companyAttachments.map((file: any) => (
            <TouchableOpacity key={file.id} onPress={() => handleOpenFile(file)}>
              <Text style={styles.attachmentLink}>{file.originalName}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {partnerAttachments.length > 0 && (
        <View style={styles.attachmentBox}>
          <Text style={styles.detailLabel}>Anexos do Advogado:</Text>
          {partnerAttachments.map((file: any) => (
            <TouchableOpacity key={file.id} onPress={() => handleOpenFile(file)}>
              <Text style={styles.attachmentLink}>{file.originalName}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.buttonContainer}>{renderActionButtons()}</View>

      <Modal visible={isAssignModalVisible} transparent={true} animationType="fade" onRequestClose={() => setAssignModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Atribuir a um Parceiro</Text>
            {diligence.interestedPartners && diligence.interestedPartners.length > 0 ? (
              diligence.interestedPartners.map((p: any) => (
                <View key={p.id} style={styles.partnerItem}>
                  <Text>{p.partnerProfile.fullName}</Text>
                  <Button title="Atribuir" onPress={() => handleAssign(p.id)} />
                </View>
              ))
            ) : <Text>Nenhum parceiro interessado.</Text>}
            <View style={{ marginTop: 20 }}>
              <Button title="Cancelar" onPress={() => setAssignModalVisible(false)} color="gray" />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={isApproveModalVisible} animationType="slide" onRequestClose={() => setApproveModalVisible(false)}>
        <View style={styles.modalView}>
          <Text style={styles.modalTitle}>Aprovar e Enviar Cobrança</Text>
          <Button title="Anexar Imagem do QR Code" onPress={handlePickQrCode} />
          {qrCodeFile && <Text style={{marginVertical: 10}}>{qrCodeFile.name}</Text>}
          <TextInput
            style={styles.paymentInput}
            placeholder="Instruções para Cartão de Crédito/Débito (opcional)"
            value={paymentInstructions}
            onChangeText={setPaymentInstructions}
            multiline
          />
          <Button title="Enviar Cobrança" onPress={handleApproveAndSendPayment} />
          <View style={{marginTop: 15}}>
            <Button title="Cancelar" onPress={() => setApproveModalVisible(false)} color="gray" />
          </View>
        </View>
      </Modal>

      <Modal visible={isImageModalVisible} transparent={true} animationType="fade" onRequestClose={() => setImageModalVisible(false)}>
        <View style={styles.imageModalContainer}>
          <Image source={{ uri: selectedImageUrl }} style={styles.fullscreenImage} resizeMode="contain" />
          <TouchableOpacity style={styles.closeButton} onPress={() => setImageModalVisible(false)}>
            <Text style={styles.closeButtonText}>Fechar</Text>
          </TouchableOpacity>
        </View>
      </Modal>
      
      <Modal visible={isPdfModalVisible} animationType="slide" onRequestClose={() => setPdfModalVisible(false)}>
        <View style={{ flex: 1, paddingTop: 40 }}>
          {selectedPdfUrl ? <WebView source={{ uri: selectedPdfUrl }} style={{ flex: 1 }} /> : <ActivityIndicator size="large"/>}
          <Button title="Fechar" onPress={() => setPdfModalVisible(false)} />
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  detailBox: { marginBottom: 15, backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#eee' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#007bff' },
  detailRow: { fontSize: 16, marginBottom: 8 },
  detailLabel: { fontWeight: 'bold' },
  buttonContainer: { marginTop: 20 },
  modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { width: '90%', backgroundColor: 'white', padding: 20, borderRadius: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  partnerItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  attachmentBox: { marginBottom: 20, backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#eee' },
  attachmentLink: { fontSize: 16, color: '#007bff', textDecorationLine: 'underline', marginTop: 5 },
  imageModalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
  fullscreenImage: { width: '100%', height: '100%' },
  closeButton: { position: 'absolute', top: 50, right: 20, padding: 10, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 5 },
  closeButtonText: { color: '#000', fontWeight: 'bold' },
  paymentBox: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 20,
    alignItems: 'center',
  },
  paymentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  qrCodeImage: {
    width: 250,
    height: 250,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  paymentText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#333',
  },
  modalView: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  paymentInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    height: 100,
    textAlignVertical: 'top',
    marginVertical: 20,
  },
});
