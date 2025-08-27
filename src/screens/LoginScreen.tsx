import React, { useState, useContext } from 'react';
import { StyleSheet, Text, View, TextInput, Alert, Image, ScrollView, TouchableOpacity } from 'react-native';
import { AuthContext } from '../AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen({ navigation }: { navigation: any }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Erro', 'Por favor, preencha o usuário e a senha.');
      return;
    }
    try {
      await login(username, password);
    } catch (error: any) {
      Alert.alert('Erro no Login', error.response?.data?.message || 'Credenciais inválidas ou erro de conexão.');
    }
  };

  const handleNotImplemented = () => {
    Alert.alert('Em Breve', 'Esta funcionalidade ainda não foi implementada.');
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.header}>
        <Image
          source={require('../../assets/Logo-Lexlink.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <View style={styles.form}>
        <TextInput
          placeholder="Usuário ou E-mail"
          value={username}
          onChangeText={setUsername}
          style={styles.input}
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />
        <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
          <Text style={styles.buttonText}>Entrar</Text>
        </TouchableOpacity>
        <Text style={styles.subtitle}>Não tem conta?</Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.buttonText}>Cadastrar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.links}>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleNotImplemented}>
          <Text style={styles.buttonTextSmall}>Fale Conosco</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleNotImplemented}>
          <Text style={styles.buttonTextSmall}>Perguntas</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleNotImplemented}>
          <Text style={styles.buttonTextSmall}>Redes Sociais</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.iconNavbar}>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('TermsOfUse')}>
          <Ionicons name="document-text-outline" style={styles.icon} />
          <Text style={styles.iconLabel}>Termos de Uso</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('PrivacyPolicy')}>
          <Ionicons name="shield-checkmark-outline" style={styles.icon} />
          <Text style={styles.iconLabel}>Privacidade</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('HowItWorks')}>
          <Ionicons name="help-circle-outline" style={styles.icon} />
          <Text style={styles.iconLabel}>Como Funciona</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Lex Link © Desenvolvido por AntonniF</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingTop: 50,
    padding: 30,
    paddingHorizontal: 24,
    backgroundColor: '#121559',
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
  },
  logo: {
    height: 250,
    width: 480,
  },
  form: {
    alignItems: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 12,
    marginVertical: 8,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  primaryButton: {
    backgroundColor: '#0d6efd',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  subtitle: {
    marginTop: 20,
    fontSize: 16,
    color: '#fff',
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10,
  },
  secondaryButton: {
    backgroundColor: '#0dcaf0',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignItems: 'center',
  },
  buttonTextSmall: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  iconNavbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    marginTop: 20,
  },
  iconButton: {
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 32,
    color: '#fff',
  },
  iconLabel: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#fff',
    fontSize: 14,
  },
});