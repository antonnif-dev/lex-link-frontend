import React, { useState, useEffect, useContext, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Button,
} from 'react-native';
import apiClient from '../api/axios';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { AuthContext } from '../AuthContext';

export default function MessagesScreen({ navigation }: { navigation: any }) {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useContext(AuthContext);
  const isFocused = useIsFocused();

  useLayoutEffect(() => {
    let buttonTitle = '';
    let buttonAction: () => void;

    if (user?.role === 'ADMIN') {
      buttonTitle = 'Nova (Admin)';
      buttonAction = () => navigation.navigate('Admin', { screen: 'AdminStartConversation' });
    } else if (user?.role === 'COMPANY' || user?.role === 'PARTNER') {
      buttonTitle = 'Nova';
      buttonAction = () => navigation.navigate('CreateConversation');
    } else {
      navigation.setOptions({ headerRight: () => null });
      return;
    }

    navigation.setOptions({
      headerRight: () => (
        <Button
          onPress={buttonAction}
          title={buttonTitle}
        />
      ),
    });
  }, [navigation, user]);

  const fetchConversations = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/messaging/conversations');
      setConversations(response.data);
    } catch (error) {
      console.error('Erro ao buscar conversas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchConversations();
    }
  }, [isFocused]);

  const handlePressConversation = (conversationId: string) => {
    navigation.navigate('Chat', { conversationId });
  };

  const renderItem = ({ item }: { item: any }) => {
    const isAdmin = user?.role === 'ADMIN';
    const otherParty = isAdmin ? item.participant : item.admin;

    const otherPartyUsername = otherParty?.username;
    const otherPartyRealName =
      otherParty?.partnerProfile?.fullName ||
      otherParty?.companyProfile?.companyName;

    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => handlePressConversation(item.id)}
      >
        <Text style={styles.itemTitle}>Conversa com: {otherPartyUsername}</Text>
        {otherPartyRealName && (
          <Text style={styles.itemSubtitle}>{otherPartyRealName}</Text>
        )}
        <Text style={styles.itemPreview}>
          Última mensagem: {item.messages[0]?.content || 'Nenhuma mensagem.'}
        </Text>
        <Text style={styles.itemDate}>
          {new Date(item.updatedAt).toLocaleString('pt-BR')}
        </Text>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.containerCentered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={conversations}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma conversa encontrada.</Text>}
        onRefresh={fetchConversations}
        refreshing={isLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d6efd',
  },
  containerCentered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemContainer: {
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#eee',
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#555',
  },
  itemPreview: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  itemDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 10,
    textAlign: 'right',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#666',
  },
});