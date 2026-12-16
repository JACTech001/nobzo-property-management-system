import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { Accept: 'application/json' }
});

export async function fetchProperties() {
  const response = await api.get('/properties');
  return response.data.data.properties;
}

export async function fetchProperty(id) {
  const response = await api.get(`/properties/${id}`);
  return response.data.data.property;
}
