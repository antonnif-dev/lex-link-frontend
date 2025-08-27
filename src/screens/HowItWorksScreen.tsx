import React from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';

export default function HowItWorksScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Como o Lex Link Funciona</Text>
      
      <Text style={styles.heading}>Para Empresas</Text>
      <Text style={styles.paragraph}>
        1. Crie sua conta e publique uma nova diligência com todos os detalhes necessários.
        2. Sua diligência será revisada por nossa equipe de administração.
        3. Após a aprovação, você receberá as instruções para pagamento manual (PIX ou Cartão).
        4. Após a confirmação do pagamento, sua diligência será disponibilizada para nossa rede de parceiros.
        5. Acompanhe o andamento, receba o resultado e avalie o serviço prestado.
      </Text>

      <Text style={styles.heading}>Para Parceiros (Advogados)</Text>
      <Text style={styles.paragraph}>
        1. Cadastre-se e aguarde a aprovação do seu perfil pela nossa equipe.
        2. Após a aprovação, navegue pela lista de diligências disponíveis.
        3. Encontrou uma interessante? Manifeste seu interesse.
        4. Se o administrador te atribuir a tarefa, você receberá uma notificação e todos os detalhes.
        5. Execute o trabalho, envie o resultado e aguarde a aprovação do admin.
        6. Após a aprovação final, o valor (com desconto da comissão) é creditado instantaneamente na sua carteira.
        7. Acumule saldo e solicite o saque quando quiser.
      </Text>
      
      <View style={{height: 40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  heading: { fontSize: 18, fontWeight: 'bold', marginTop: 15, marginBottom: 5, color: '#007bff' },
  paragraph: { fontSize: 16, lineHeight: 24, textAlign: 'justify' },
});