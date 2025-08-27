import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert, ScrollView, ActivityIndicator, TouchableOpacity} from 'react-native';
import apiClient from '../api/axios';
import { Picker } from '@react-native-picker/picker';
import DateTimePickerModal from "react-native-modal-datetime-picker";

export default function EditDiligenceScreen({ route, navigation }: { route: any, navigation: any }) {
  const { diligence } = route.params;

  const [value, setValue] = useState(diligence.value.toString());
  const [addressComplement, setAddressComplement] = useState(diligence.addressComplement || '');
  const [description, setDescription] = useState(diligence.description);
  const [categoryId, setCategoryId] = useState(diligence.categoryId);
  const [categories, setCategories] = useState([]);
  
  const [date, setDate] = useState(new Date(diligence.deadline));
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState(diligence.cityId.toString());

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [categoriesRes, statesRes] = await Promise.all([
          apiClient.get('/categories'),
          apiClient.get('/locations/states'),
        ]);
        setCategories(categoriesRes.data);
        setStates(statesRes.data);
        
        const cityResponse = await apiClient.get(`/cities/${diligence.cityId}`);
        const stateId = cityResponse.data.stateId;
        setSelectedState(stateId.toString());

      } catch (error) {
        console.error('Erro ao buscar dados iniciais', error);
      }
    };
    fetchInitialData();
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
    }
  }, [selectedState]);

  const handleUpdate = async () => {
    try {
      const payload = {
        value: parseFloat(value),
        description,
        deadline: date.toISOString(),
        categoryId,
        cityId: parseInt(selectedCity, 10),
        addressComplement,
      };
      await apiClient.patch(`/diligences/${diligence.id}`, payload);
      Alert.alert('Sucesso', 'Diligência atualizada com sucesso.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível atualizar a diligência.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Categoria</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={categoryId} onValueChange={(itemValue) => setCategoryId(itemValue)}>
          {categories.map((cat: any) => (
            <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Estado</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={selectedState} onValueChange={(itemValue) => setSelectedState(itemValue)}>
          {states.map((state: any) => (
            <Picker.Item key={state.id} label={state.name} value={state.id} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Cidade</Text>
      <View style={styles.pickerContainer}>
        <Picker selectedValue={selectedCity} onValueChange={(itemValue) => setSelectedCity(itemValue)} enabled={cities.length > 0}>
          {cities.map((city: any) => (
            <Picker.Item key={city.id} label={city.name} value={city.id} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Endereço / Complemento</Text>
      <TextInput style={styles.input} value={addressComplement} onChangeText={setAddressComplement} />

      <Text style={styles.label}>Valor (R$)</Text>
      <TextInput style={styles.input} value={value} onChangeText={setValue} keyboardType="numeric" />
      
      <Text style={styles.label}>Descrição</Text>
      <TextInput style={styles.input} value={description} onChangeText={setDescription} multiline />
      
      <Text style={styles.label}>Prazo Final</Text>
      <TouchableOpacity onPress={() => setDatePickerVisibility(true)} style={styles.datePickerButton}>
        <Text style={styles.datePickerText}>{date.toLocaleString('pt-BR')}</Text>
      </TouchableOpacity>
      
      <DateTimePickerModal isVisible={isDatePickerVisible} mode="datetime" onConfirm={(d) => { setDate(d); setDatePickerVisibility(false); }} onCancel={() => setDatePickerVisibility(false)} />
      
      <Button title="Salvar Alterações" onPress={handleUpdate} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 5, marginBottom: 10 },
  pickerContainer: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, marginBottom: 10 },
  datePickerButton: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 5, marginBottom: 10, justifyContent: 'center', height: 50 },
  datePickerText: { fontSize: 16 },
});