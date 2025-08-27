import React, { useState, useContext } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Alert, TouchableOpacity, ScrollView, Image } from 'react-native';
import apiClient from '../api/axios';
import * as DocumentPicker from 'expo-document-picker';
import { AuthContext } from '../AuthContext';

export default function RegisterScreen({ navigation }: { navigation: any }) {
  const { loginWithToken } = useContext(AuthContext);
  const [role, setRole] = useState<'COMPANY' | 'PARTNER'>('COMPANY');

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [companyName, setCompanyName] = useState('');
  const [cnpj, setCnpj] = useState('');

  const [fullName, setFullName] = useState('');
  const [cpf, setCpf] = useState('');
  const [oabNumber, setOabNumber] = useState('');
  
  const [profilePicture, setProfilePicture] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handlePickImage = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'image/*',
      });
      if (!result.canceled) {
        setProfilePicture(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
    }
  };

  const handleRegister = async () => {
    setIsUploading(true);
    let profilePicturePath = '';

    try {
      if (role === 'PARTNER' && profilePicture) {
        const formData = new FormData();
        formData.append('file', {
          uri: profilePicture.uri,
          name: profilePicture.name,
          type: profilePicture.mimeType,
        } as any);

        const response = await apiClient.post('/files/public-upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        profilePicturePath = response.data.path;
      }

      const commonData = { username, email, password, phone, address };
      let endpoint = '';
      let payload = {};

      if (role === 'COMPANY') {
        endpoint = '/auth/register/company';
        payload = { ...commonData, companyName, cnpj };
      } else {
        endpoint = '/auth/register/partner';
        payload = { ...commonData, fullName, cpf, oabNumber, profilePicturePath };
      }

      const response = await apiClient.post(endpoint, payload);
      const token = response.data.token.access_token;
      
      Alert.alert(
        'Sucesso!',
        'Cadastro realizado com sucesso. Você será logado automaticamente.',
        [{
          text: 'OK',
          onPress: () => loginWithToken(token)
        }]
      );
    } catch (error: any) {
      Alert.alert('Erro no Cadastro', error.response?.data?.message || 'Não foi possível completar o cadastro.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.roleSelector}>
        <TouchableOpacity
          style={[styles.roleButton, role === 'COMPANY' && styles.roleButtonActive]}
          onPress={() => setRole('COMPANY')}
        >
          <Text style={[styles.roleText, role === 'COMPANY' && styles.roleTextActive]}>Sou Empresa</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.roleButton, role === 'PARTNER' && styles.roleButtonActive]}
          onPress={() => setRole('PARTNER')}
        >
          <Text style={[styles.roleText, role === 'PARTNER' && styles.roleTextActive]}>Sou Parceiro</Text>
        </TouchableOpacity>
      </View>

      {role === 'PARTNER' && (
        <TouchableOpacity onPress={handlePickImage} style={styles.imagePicker}>
          {profilePicture ? (
            <Image source={{ uri: profilePicture.uri }} style={styles.profileImage} />
          ) : (
            <Text style={styles.imagePickerText}>Selecionar Foto de Perfil</Text>
          )}
        </TouchableOpacity>
      )}

      <TextInput style={styles.input} placeholder="Nome de Usuário" value={username} onChangeText={setUsername} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Senha" value={password} onChangeText={setPassword} secureTextEntry />
      <TextInput style={styles.input} placeholder="Telefone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="Endereço" value={address} onChangeText={setAddress} />

      {role === 'COMPANY' && (
        <>
          <TextInput style={styles.input} placeholder="Nome da Empresa" value={companyName} onChangeText={setCompanyName} />
          <TextInput style={styles.input} placeholder="CNPJ" value={cnpj} onChangeText={setCnpj} keyboardType="number-pad" />
        </>
      )}

      {role === 'PARTNER' && (
        <>
          <TextInput style={styles.input} placeholder="Nome Completo" value={fullName} onChangeText={setFullName} />
          <TextInput style={styles.input} placeholder="CPF" value={cpf} onChangeText={setCpf} keyboardType="number-pad" />
          <TextInput style={styles.input} placeholder="Número da OAB" value={oabNumber} onChangeText={setOabNumber} />
        </>
      )}

      <Button
        title={isUploading ? "Cadastrando..." : "Cadastrar"}
        onPress={handleRegister}
        disabled={isUploading}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  roleSelector: {
    flexDirection: 'row',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#007bff',
    borderRadius: 5,
  },
  roleButton: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
  },
  roleButtonActive: {
    backgroundColor: '#007bff',
  },
  roleText: {
    color: '#007bff',
  },
  roleTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
  },
  imagePicker: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#ced4da',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  imagePickerText: {
    color: '#495057',
    textAlign: 'center',
  },
});