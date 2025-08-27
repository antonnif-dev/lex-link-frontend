import React from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';

export default function PrivacyPolicyScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Política de Privacidade</Text>
      <Text style={styles.date}>Última atualização: 27 de Julho de 2025</Text>
      
      <Text style={styles.heading}>1. Coleta de Informações</Text>
      <Text style={styles.paragraph}>
        Coletamos as informações que você nos fornece durante o cadastro, como nome, e-mail, CPF/CNPJ, endereço e número da OAB. Também coletamos dados gerados pelo uso da plataforma, como histórico de diligências e transações financeiras.
      </Text>

      <Text style={styles.heading}>2. Uso das Informações</Text>
      <Text style={styles.paragraph}>
        Utilizamos suas informações para operar, manter e melhorar a Plataforma; para processar transações e enviar notificações; para validar a identidade dos usuários e garantir a segurança do ambiente.
      </Text>

      <Text style={styles.heading}>3. Compartilhamento de Dados</Text>
      <Text style={styles.paragraph}>
        Não compartilhamos suas informações pessoais com terceiros, exceto quando necessário para a execução do serviço (ex: o nome da Empresa é visível para o Parceiro atribuído) ou quando exigido por lei.
      </Text>

      <Text style={styles.heading}>4. Segurança</Text>
      <Text style={styles.paragraph}>
        Empregamos medidas de segurança para proteger suas informações contra acesso não autorizado, alteração ou destruição. As senhas são armazenadas de forma criptografada.
      </Text>
      
      <View style={{height: 40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#0d6efd' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  date: { fontSize: 12, color: '#888', marginBottom: 20, fontStyle: 'italic' },
  heading: { fontSize: 18, fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
  paragraph: { fontSize: 16, lineHeight: 24, textAlign: 'justify' },
});