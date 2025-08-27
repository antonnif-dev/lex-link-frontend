import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert } from 'react-native';
import apiClient from '../api/axios';
import * as DocumentPicker from 'expo-document-picker';

export default function CompleteDiligenceScreen({ route, navigation }: { route: any, navigation: any }) {
  const { diligenceId } = route.params;
  const [completionNotes, setCompletionNotes] = useState('');
  const [files, setFiles] = useState<DocumentPicker.DocumentPickerAsset[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handlePickDocuments = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        multiple: true,
      });
      if (!result.canceled) {
        setFiles(result.assets);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar os arquivos.');
    }
  };

  const handleSubmit = async () => {
    if (completionNotes.trim() === '') {
      Alert.alert('Erro', 'As notas de conclusão são obrigatórias.');
      return;
    }
    setIsUploading(true);
    try {
      const uploadedFileIds = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', {
          uri: file.uri,
          name: file.name,
          type: file.mimeType,
        } as any);

        const response = await apiClient.post('/files/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        uploadedFileIds.push(response.data.id);
      }

      const payload = {
        completionNotes,
        attachmentIds: uploadedFileIds,
      };

      await apiClient.patch(`/diligences/${diligenceId}/complete`, payload);
      Alert.alert('Sucesso', 'Diligência finalizada e enviada para aprovação.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível finalizar a diligência.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Notas de Conclusão</Text>
      <TextInput
        style={styles.input}
        placeholder="Descreva o que foi feito, anexe links, etc."
        value={completionNotes}
        onChangeText={setCompletionNotes}
        multiline
        numberOfLines={6}
      />
      
      <View style={styles.buttonContainer}>
        <Button title="Anexar Arquivos" onPress={handlePickDocuments} />
      </View>
      {files.map((file, index) => (
        <Text key={index} style={styles.fileName}>{file.name}</Text>
      ))}

      <View style={styles.buttonContainer}>
        <Button title={isUploading ? "Enviando..." : "Enviar para Aprovação"} onPress={handleSubmit} disabled={isUploading} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 20,
    textAlignVertical: 'top',
    height: 120,
  },
  buttonContainer: {
    marginVertical: 10,
  },
  fileName: {
    fontStyle: 'italic',
    color: '#666',
    marginLeft: 10,
  },
});