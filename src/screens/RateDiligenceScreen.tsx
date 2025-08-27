import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, Alert, TouchableOpacity } from 'react-native';
import apiClient from '../api/axios';

export default function RateDiligenceScreen({ route, navigation }: { route: any; navigation: any }) {
  const { diligenceId } = route.params;
  const [rating, setRating] = useState(0);

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Erro', 'Por favor, selecione uma nota de 1 a 5.');
      return;
    }
    try {
      await apiClient.patch(`/diligences/${diligenceId}/rate`, { rating });
      Alert.alert('Sucesso', 'Avaliação enviada com sucesso.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível enviar a avaliação.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Qual sua avaliação para este serviço?</Text>
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => setRating(star)}>
            <Text style={[styles.star, rating >= star && styles.starSelected]}>★</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Button title="Enviar Avaliação" onPress={handleSubmit} disabled={rating === 0} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  starsContainer: { flexDirection: 'row', marginBottom: 30 },
  star: { fontSize: 40, color: 'lightgray', marginHorizontal: 5 },
  starSelected: { color: 'gold' },
});