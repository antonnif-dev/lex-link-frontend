import React from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';

export default function TermsOfUseScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Termos e Condições de Uso</Text>
      <Text style={styles.date}>Última atualização: 27 de Julho de 2025</Text>
      
      <Text style={styles.heading}>1. Aceitação dos Termos</Text>
      <Text style={styles.paragraph}>
        Ao se cadastrar e utilizar a plataforma Lex Link ("Plataforma"), você concorda em cumprir e estar legalmente vinculado a estes Termos e Condições de Uso ("Termos"). Estes Termos regem seu acesso e uso da Plataforma e constituem um acordo legal vinculativo entre você e a Lex Link.
      </Text>

      <Text style={styles.heading}>2. Descrição do Serviço</Text>
      <Text style={styles.paragraph}>
        A Lex Link é uma plataforma que conecta advogados e correspondentes jurídicos ("Parceiros") a escritórios de advocacia e empresas ("Empresas") para a realização de diligências jurídicas. A Plataforma facilita a publicação, candidatura, atribuição, gerenciamento e pagamento desses serviços.
      </Text>

      <Text style={styles.heading}>3. Obrigações dos Usuários</Text>
      <Text style={styles.paragraph}>
        - As Empresas concordam em fornecer descrições claras e precisas das diligências, bem como em efetuar o pagamento acordado após a aprovação do serviço.
        - Os Parceiros concordam em executar as diligências com profissionalismo, zelo e dentro dos prazos estabelecidos.
        - Todos os usuários concordam em não compartilhar informações falsas ou enganosas e em manter a confidencialidade das informações acessadas através da Plataforma.
      </Text>

      <Text style={styles.heading}>4. Pagamentos e Comissões</Text>
      <Text style={styles.paragraph}>
        A plataforma retém uma comissão de 10% sobre o valor de cada diligência concluída com sucesso. O valor restante (90%) é repassado para a carteira do Parceiro. O fluxo de pagamento e saque está sujeito às regras e prazos descritos na seção "Como Funciona".
      </Text>
      
      <View style={{height: 40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  date: { fontSize: 12, color: '#888', marginBottom: 20, fontStyle: 'italic' },
  heading: { fontSize: 18, fontWeight: 'bold', marginTop: 15, marginBottom: 5 },
  paragraph: { fontSize: 16, lineHeight: 24, textAlign: 'justify' },
});