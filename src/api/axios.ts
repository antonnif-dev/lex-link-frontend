import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

//export const API_URL = 'http://172.17.240.1:3000';
export const API_URL = 'https://lex-link-backend.onrender.com';

const apiClient = axios.create({
  baseURL: API_URL,
});

apiClient.interceptors.request.use(
  async (config) => {
    console.log('--- Interceptor do Axios Ativado ---');
    const token = await AsyncStorage.getItem('userToken');
    
    if (token) {
      console.log('Token encontrado no AsyncStorage e adicionado ao cabeçalho.');
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.log('Nenhum token encontrado no AsyncStorage para esta requisição.');
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default apiClient;