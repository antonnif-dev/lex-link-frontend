import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert, ScrollView, TouchableOpacity, Platform } from 'react-native';
import apiClient from '../api/axios';
import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import DateTimePickerModal from "react-native-modal-datetime-picker";

export default function CreateDiligenceScreen({ navigation }: { navigation: any }) {
  const [value, setValue] = useState('');
  const [addressComplement, setAddressComplement] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  const [files, setFiles] = useState<DocumentPicker.DocumentPickerAsset[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const [date, setDate] = useState(new Date());
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiClient.get('/categories');
        setCategories(response.data);
      } catch (error) {
        console.error('Erro ao buscar categorias:', error);
      }
    };

    const fetchStates = async () => {
      try {
        const response = await apiClient.get('/locations/states');
        console.log('Resposta da API de estados:', response.data);
        setStates(response.data);
      } catch (error) {
        console.error('Erro ao buscar estados:', error);
      }
    };

    fetchCategories();
    fetchStates();
  }, []);

  useEffect(() => {
    if (selectedState) {
      const fetchCities = async () => {
        try {
          const response = await apiClient.get(`/locations/states/${selectedState}/cities`);
          setCities(response.data);
        } catch (error) {
          console.error('Erro ao buscar cidades', error);
        }
      };
      fetchCities();
    } else {
      setCities([]);
    }
  }, [selectedState]);

  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);
  const handleConfirmDate = (selectedDate: Date) => {
    setDate(selectedDate);
    hideDatePicker();
  };

  const handlePickDocuments = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: '*/*', multiple: true });
      if (!result.canceled) {
        setFiles(result.assets);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar os arquivos.');
    }
  };

  const handleSubmit = async () => {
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
        value: parseFloat(value) || 0,
        description,
        deadline: date.toISOString(),
        categoryId,
        cityId: parseInt(selectedCity, 10),
        addressComplement,
        attachmentIds: uploadedFileIds,
      };
      await apiClient.post('/diligences', payload);
      Alert.alert('Sucesso', 'Diligência criada como rascunho e enviada para revisão.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      let displayMessage = 'Não foi possível criar a diligência.';
      if (error.response?.data?.message) {
        const serverMessage = error.response.data.message;
        displayMessage = Array.isArray(serverMessage) ? serverMessage.join('\n') : serverMessage;
      }
      Alert.alert('Erro', displayMessage);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Categoria</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={categoryId} onValueChange={(itemValue) => setCategoryId(itemValue)}>
          <Picker.Item label="Selecione uma categoria..." value="" />
          {categories.map((cat: any) => (
            <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Estado</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={selectedState} onValueChange={(itemValue) => setSelectedState(itemValue)}>
          <Picker.Item label="Selecione um estado..." value="" />
          {states.map((state: any) => (
            <Picker.Item key={state.id} label={state.name} value={state.id} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Cidade</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={selectedCity} onValueChange={(itemValue) => setSelectedCity(itemValue)} enabled={cities.length > 0}>
          <Picker.Item label={selectedState ? "Selecione uma cidade..." : "Selecione um estado primeiro"} value="" />
          {cities.map((city: any) => (
            <Picker.Item key={city.id} label={city.name} value={city.id} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Endereço / Complemento</Text>
      <TextInput style={styles.input} placeholder="Ex: Fórum Central, Sala 101" value={addressComplement} onChangeText={setAddressComplement} />

      <Text style={styles.label}>Valor (R$)</Text>
      <TextInput style={styles.input} placeholder="Ex: 150.00" value={value} onChangeText={setValue} keyboardType="numeric" />
      
      <Text style={styles.label}>Descrição</Text>
      <TextInput style={styles.input} placeholder="Detalhes do serviço" value={description} onChangeText={setDescription} multiline />
      
      <Text style={styles.label}>Prazo Final</Text>
      <TouchableOpacity onPress={showDatePicker} style={styles.datePickerButton}>
        <Text style={styles.datePickerText}>{date.toLocaleString('pt-BR')}</Text>
      </TouchableOpacity>
      
      <DateTimePickerModal isVisible={isDatePickerVisible} mode="datetime" onConfirm={handleConfirmDate} onCancel={hideDatePicker} />
      
      <View style={{marginVertical: 10}}>
        <Button title="Anexar Arquivos" onPress={handlePickDocuments} />
        {files.map((file, index) => (
          <Text key={index} style={styles.fileName}>{file.name}</Text>
        ))}
      </View>
      
      <Button title={isUploading ? "Enviando..." : "Enviar para Revisão"} onPress={handleSubmit} disabled={isUploading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 5, marginBottom: 10 },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    marginBottom: 10,
  },
  fileName: { fontStyle: 'italic', color: '#666', marginTop: 5, marginLeft: 10 },
  datePickerButton: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    justifyContent: 'center',
    height: 50,
  },
  datePickerText: {
    fontSize: 16,
  }
});