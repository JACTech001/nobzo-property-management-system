import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { Accept: 'application/json' }
});

export async function fetchProperties() {
  // The API defaults to 10 records; request up to its supported maximum
  // so the mobile listing includes all currently seeded properties.
  const response = await api.get('/properties', { params: { limit: 50 } });
  return response.data.data.properties;
}

export async function fetchProperty(id) {
  const response = await api.get(`/properties/${id}`);
  return response.data.data.property;
}
