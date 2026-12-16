import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator, FlatList, Image, Pressable, RefreshControl,
  SafeAreaView, ScrollView, StyleSheet, Text, View
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { fetchProperties, fetchProperty } from './src/api/client';

const formatPrice = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString(undefined, { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })
    : String(value);
};

function PropertyCard({ property, onPress }) {
  const cover = property.images && property.images[0];
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button">
      {cover ? (
        <Image source={{ uri: cover }} style={styles.cardImage} resizeMode="cover" />
      ) : (
        <View style={[styles.cardImage, styles.imagePlaceholder]}>
          <Text style={styles.placeholderText}>No image available</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={styles.propertyTitle} numberOfLines={2}>{property.title}</Text>
        <Text style={styles.location} numberOfLines={1}>{property.location}</Text>
        <Text style={styles.price}>{formatPrice(property.price)}</Text>
      </View>
    </Pressable>
  );
}

function PropertyDetails({ property, onBack }) {
  const [activeImage, setActiveImage] = useState(0);
  const images = property.images || [];
  return (
    <View style={styles.screen}>
      <Pressable onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>‹  Back to properties</Text>
      </Pressable>
      <ScrollView showsVerticalScrollIndicator={false}>
        {images.length > 0 ? (
          <Image source={{ uri: images[activeImage] }} style={styles.detailImage} resizeMode="cover" />
        ) : (
          <View style={[styles.detailImage, styles.imagePlaceholder]}>
            <Text style={styles.placeholderText}>No image available</Text>
          </View>
        )}
        {images.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbnails}>
            {images.map((uri, index) => (
              <Pressable key={uri + index} onPress={() => setActiveImage(index)}>
                <Image source={{ uri }} style={[styles.thumbnail, activeImage === index && styles.thumbnailActive]} />
              </Pressable>
            ))}
          </ScrollView>
        )}
        <View style={styles.detailBody}>
          <Text style={styles.detailTitle}>{property.title}</Text>
          <Text style={styles.detailLocation}>{property.location}</Text>
          <Text style={styles.detailPrice}>{formatPrice(property.price)}</Text>
          <Text style={styles.sectionHeading}>Description</Text>
          <Text style={styles.description}>{property.description}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

export default function App() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadProperties = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const items = await fetchProperties();
      setProperties(items);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load properties. Check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadProperties(); }, [loadProperties]);

  const openProperty = async (id) => {
    setLoading(true);
    setError('');
    try {
      const property = await fetchProperty(id);
      setSelectedProperty(property);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load property details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const content = selectedProperty ? (
    <PropertyDetails property={selectedProperty} onBack={() => { setSelectedProperty(null); setError(''); }} />
  ) : (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>NOBZO VERSE</Text>
        <Text style={styles.heading}>Find your next property</Text>
        <Text style={styles.subheading}>Explore available properties and view their details.</Text>
      </View>
      {loading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color="#1D4ED8" />
          <Text style={styles.stateText}>Loading properties…</Text>
        </View>
      ) : error ? (
        <View style={styles.stateContainer}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.stateText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={() => loadProperties()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : properties.length === 0 ? (
        <View style={styles.stateContainer}>
          <Text style={styles.emptyTitle}>No properties available</Text>
          <Text style={styles.stateText}>Please check back later for new listings.</Text>
          <Pressable style={styles.retryButton} onPress={() => loadProperties()}>
            <Text style={styles.retryText}>Refresh</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={properties}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <PropertyCard property={item} onPress={() => openProperty(item.id)} />}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadProperties(true)} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      {content}
      {loading && selectedProperty === null && !properties.length ? null : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F8FA' },
  screen: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 18, backgroundColor: '#FFFFFF' },
  eyebrow: { color: '#1D4ED8', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  heading: { color: '#111827', fontSize: 27, lineHeight: 34, fontWeight: '800', marginTop: 8 },
  subheading: { color: '#667085', fontSize: 14, lineHeight: 21, marginTop: 6 },
  listContent: { padding: 16, paddingBottom: 28 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, overflow: 'hidden', marginBottom: 16, borderWidth: 1, borderColor: '#E7EAF0' },
  cardImage: { width: '100%', height: 190, backgroundColor: '#E9EDF3' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderText: { color: '#667085', fontSize: 13 },
  cardBody: { padding: 15 },
  propertyTitle: { color: '#101828', fontSize: 17, fontWeight: '700', lineHeight: 23 },
  location: { color: '#667085', fontSize: 13, marginTop: 5 },
  price: { color: '#1D4ED8', fontSize: 17, fontWeight: '800', marginTop: 10 },
  stateContainer: { flex: 1, padding: 28, alignItems: 'center', justifyContent: 'center' },
  stateText: { color: '#667085', fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 10 },
  errorTitle: { color: '#B42318', fontSize: 18, fontWeight: '700' },
  emptyTitle: { color: '#101828', fontSize: 18, fontWeight: '700' },
  retryButton: { backgroundColor: '#1D4ED8', borderRadius: 9, paddingHorizontal: 20, paddingVertical: 11, marginTop: 18 },
  retryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  backButton: { paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#FFFFFF' },
  backText: { color: '#1D4ED8', fontSize: 14, fontWeight: '700' },
  detailImage: { width: '100%', height: 260, backgroundColor: '#E9EDF3' },
  thumbnails: { paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#FFFFFF' },
  thumbnail: { width: 66, height: 58, borderRadius: 8, marginRight: 8, borderWidth: 2, borderColor: 'transparent' },
  thumbnailActive: { borderColor: '#1D4ED8' },
  detailBody: { padding: 20 },
  detailTitle: { color: '#101828', fontSize: 24, lineHeight: 31, fontWeight: '800' },
  detailLocation: { color: '#667085', fontSize: 14, marginTop: 7 },
  detailPrice: { color: '#1D4ED8', fontSize: 22, fontWeight: '800', marginTop: 14 },
  sectionHeading: { color: '#101828', fontSize: 16, fontWeight: '800', marginTop: 26, marginBottom: 8 },
  description: { color: '#475467', fontSize: 15, lineHeight: 24 }
});
