import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, Button, ActivityIndicator, TextInput, Alert, Modal, ScrollView, Image, TouchableOpacity } from 'react-native';
import { AuthContext } from '../AuthContext';
import apiClient from '../api/axios';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useIsFocused } from '@react-navigation/native';

const API_URL = 'https://44b829aacc9b.ngrok-free.app';

export default function ProfileScreen() {
  const { logout, user: userFromToken } = useContext(AuthContext);
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isFocused = useIsFocused();

  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [displayName, setDisplayName] = useState('');

  const [isPasswordModalVisible, setPasswordModalVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [newProfilePicture, setNewProfilePicture] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/auth/profile');
      setProfileData(response.data);

      if (response.data.role === 'COMPANY' && response.data.companyProfile) {
        setPhone(response.data.companyProfile.phone);
        setAddress(response.data.companyProfile.address);
        setDisplayName(response.data.companyProfile.companyName);
      } else if (response.data.role === 'PARTNER' && response.data.partnerProfile) {
        setPhone(response.data.partnerProfile.phone);
        setAddress(response.data.partnerProfile.address);
        setDisplayName(response.data.partnerProfile.fullName);
      }
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchProfile();
    }
  }, [isFocused]);

  const handleSaveChanges = async () => {
    try {
      const payload: any = { phone, address };
      if (profileData.role === 'COMPANY') {
        payload.companyName = displayName;
      } else {
        payload.fullName = displayName;
      }

      await apiClient.patch('/profile/my', payload);
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso.');
      fetchProfile();
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível salvar as alterações.');
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      Alert.alert('Erro', 'A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    try {
      await apiClient.patch('/profile/change-password', { oldPassword, newPassword });
      Alert.alert('Sucesso', 'Senha alterada com sucesso.');
      setPasswordModalVisible(false);
      setOldPassword('');
      setNewPassword('');
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível alterar a senha.');
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'image/*',
      });
      if (!result.canceled) {
        setNewProfilePicture(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
    }
  };

  const handleUpdatePicture = async () => {
    if (!newProfilePicture) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: newProfilePicture.uri,
        name: newProfilePicture.name,
        type: newProfilePicture.mimeType,
      } as any);

      const uploadResponse = await apiClient.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      await apiClient.patch('/profile/my-picture', {
        profilePicturePath: uploadResponse.data.path,
      });

      Alert.alert('Sucesso', 'Foto de perfil atualizada.');
      setNewProfilePicture(null);
      fetchProfile();
    } catch (error: any) {
      Alert.alert('Erro', error.response?.data?.message || 'Não foi possível atualizar a foto.');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return <ActivityIndicator size="large" style={styles.container} />;
  }

  if (userFromToken?.role === 'ADMIN') {
    return (
      <View style={styles.adminContainer}>
        <Text style={styles.title}>Perfil de Administrador</Text>
        <Text style={styles.email}>{profileData?.email}</Text>
        <View style={styles.buttonContainer}>
          <Button title="Sair do Aplicativo" onPress={() => logout()} color="red" />
        </View>
      </View>
    );
  }

  const getProfileImageSource = () => {
    if (newProfilePicture?.uri) {
      return { uri: newProfilePicture.uri };
    }
    if (profileData?.partnerProfile?.profilePicturePath) {
      const imagePath = profileData.partnerProfile.profilePicturePath.replace(/\\/g, '/');
      return { uri: `${API_URL}/${imagePath}` };
    }
    return require('../../assets/default-avatar.png');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Meu Perfil</Text>
      
      {userFromToken.role === 'PARTNER' && profileData?.partnerProfile && (
        <>
          <View style={styles.imageContainer}>
            <Image
              source={getProfileImageSource()}
              style={styles.profileImage}
            />
            <Button title="Alterar Foto" onPress={handlePickImage} />
            {newProfilePicture && (
              <View style={styles.uploadButton}>
                <Button title={isUploading ? "Enviando..." : "Salvar Nova Foto"} onPress={handleUpdatePicture} disabled={isUploading} color="#28a745" />
              </View>
            )}
          </View>
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>
                {profileData.partnerProfile.averageRating.toFixed(1)} <Ionicons name="star" size={20} color="gold" />
              </Text>
              <Text style={styles.statLabel}>Média de Avaliações</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{profileData.partnerProfile.diligencesDone}</Text>
              <Text style={styles.statLabel}>Diligências Concluídas</Text>
            </View>
          </View>
        </>
      )}

      <Text style={styles.label}>Nome de Usuário (não editável)</Text>
      <TextInput style={[styles.input, styles.disabledInput]} value={profileData?.username} editable={false} />

      <Text style={styles.label}>E-mail (não editável)</Text>
      <TextInput style={[styles.input, styles.disabledInput]} value={profileData?.email} editable={false} />

      <Text style={styles.label}>{userFromToken.role === 'COMPANY' ? 'Nome da Empresa' : 'Nome Completo'}</Text>
      <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} />

      <Text style={styles.label}>Telefone</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Text style={styles.label}>Endereço</Text>
      <TextInput style={styles.input} value={address} onChangeText={setAddress} />

      <View style={styles.buttonContainer}>
        <Button title="Salvar Alterações" onPress={handleSaveChanges} />
      </View>
      <View style={styles.buttonContainer}>
        <Button title="Alterar Senha" onPress={() => setPasswordModalVisible(true)} color="orange" />
      </View>
      <View style={styles.buttonContainer}>
        <Button title="Sair do Aplicativo" onPress={() => logout()} color="red" />
      </View>
      
      <Modal visible={isPasswordModalVisible} animationType="slide" onRequestClose={() => setPasswordModalVisible(false)}>
        <View style={styles.modalView}>
          <Text style={styles.modalTitle}>Alterar Senha</Text>
          <TextInput style={styles.input} placeholder="Senha Antiga" value={oldPassword} onChangeText={setOldPassword} secureTextEntry />
          <TextInput style={styles.input} placeholder="Nova Senha" value={newPassword} onChangeText={setNewPassword} secureTextEntry />
          <View style={styles.modalButtonContainer}>
            <Button title="Confirmar Alteração" onPress={handleChangePassword} />
            <Button title="Cancelar" onPress={() => setPasswordModalVisible(false)} color="gray" />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  adminContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 10,
    borderWidth: 3,
    borderColor: '#007bff',
    backgroundColor: '#e9ecef',
  },
  uploadButton: {
    marginTop: 10,
    width: '60%',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#eee',
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
  },
  disabledInput: {
    backgroundColor: '#e9e9e9',
    color: '#888',
  },
  buttonContainer: {
    marginTop: 15,
  },
  modalView: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButtonContainer: {
    marginTop: 10,
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
});