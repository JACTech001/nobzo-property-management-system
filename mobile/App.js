import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, FlatList, Image, Pressable, RefreshControl,
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, View
} from 'react-native';
import { fetchProperties, fetchProperty } from './src/api/client';

const palette = {
  ink: '#17211D',
  muted: '#77827B',
  green: '#245C46',
  greenDark: '#194633',
  canvas: '#F5F7F4',
  white: '#FFFFFF',
  line: '#E7ECE7',
  soft: '#EAF1EC',
  danger: '#B42318'
};

const formatPrice = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })
    : String(value);
};

function LocationLine({ location, light = false }) {
  return (
    <View style={styles.locationLine}>
      <Text style={[styles.locationPin, light && styles.lightText]}>⌖</Text>
      <Text style={[styles.locationText, light && styles.lightText]} numberOfLines={1}>{location}</Text>
    </View>
  );
}

function PropertyCard({ property, onPress, index }) {
  const cover = property.images?.[0];
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View ${property.title}`}
    >
      <View style={styles.cardImageWrap}>
        {cover ? (
          <Image source={{ uri: cover }} style={styles.cardImage} resizeMode="cover" />
        ) : (
          <View style={[styles.cardImage, styles.imagePlaceholder]}>
            <Text style={styles.placeholderIcon}>⌂</Text>
            <Text style={styles.placeholderText}>Image coming soon</Text>
          </View>
        )}
        <View style={styles.imageTag}>
          <Text style={styles.imageTagText}>PROPERTY</Text>
        </View>
        <View style={styles.imageCount}>
          <Text style={styles.imageCountText}>{property.images?.length || 0} photos</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTitleRow}>
          <Text style={styles.propertyTitle} numberOfLines={2}>{property.title}</Text>
          <Text style={styles.cardArrow}>↗</Text>
        </View>
        <LocationLine location={property.location} />
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.priceCaption}>LISTING PRICE</Text>
            <Text style={styles.price}>{formatPrice(property.price)}</Text>
          </View>
          <View style={styles.viewDetails}>
            <Text style={styles.viewDetailsText}>View details</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function PropertyDetails({ property, onBack }) {
  const [activeImage, setActiveImage] = useState(0);
  const images = property.images || [];
  useEffect(() => setActiveImage(0), [property.id]);

  return (
    <View style={styles.screen}>
      <View style={styles.detailTopBar}>
        <Pressable onPress={onBack} style={styles.backButton} accessibilityRole="button">
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>
        <Text style={styles.detailTopTitle}>PROPERTY DETAILS</Text>
        <View style={styles.topBarSpacer} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.detailScroll}>
        <View style={styles.detailHero}>
          {images.length > 0 ? (
            <Image source={{ uri: images[activeImage] || images[0] }} style={styles.detailImage} resizeMode="cover" />
          ) : (
            <View style={[styles.detailImage, styles.imagePlaceholder]}>
              <Text style={styles.placeholderIcon}>⌂</Text>
              <Text style={styles.placeholderText}>No property image available</Text>
            </View>
          )}
          <View style={styles.detailImageLabel}>
            <Text style={styles.detailImageLabelText}>NOBZO VERSE LISTING</Text>
          </View>
        </View>
        {images.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnails}>
            {images.map((uri, index) => (
              <Pressable key={uri + index} onPress={() => setActiveImage(index)} accessibilityRole="button">
                <Image source={{ uri }} style={[styles.thumbnail, activeImage === index && styles.thumbnailActive]} />
              </Pressable>
            ))}
          </ScrollView>
        )}
        <View style={styles.detailBody}>
          <Text style={styles.detailEyebrow}>PROPERTY OVERVIEW</Text>
          <Text style={styles.detailTitle}>{property.title}</Text>
          <LocationLine location={property.location} />
          <View style={styles.detailPricePanel}>
            <Text style={styles.detailPriceCaption}>ASKING PRICE</Text>
            <Text style={styles.detailPrice}>{formatPrice(property.price)}</Text>
          </View>
          <View style={styles.sectionDivider} />
          <Text style={styles.sectionHeading}>About this property</Text>
          <Text style={styles.description}>{property.description}</Text>
          <View style={styles.infoNote}>
            <Text style={styles.infoNoteTitle}>Interested in this property?</Text>
            <Text style={styles.infoNoteText}>Contact the property management team for further information and viewing arrangements.</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function StateView({ loading, error, empty, onRetry }) {
  return (
    <View style={styles.stateContainer}>
      {loading ? (
        <>
          <ActivityIndicator size="large" color={palette.green} />
          <Text style={styles.stateTitle}>Finding available properties</Text>
          <Text style={styles.stateText}>Please wait while we load the latest listings.</Text>
        </>
      ) : (
        <>
          <View style={styles.stateIconWrap}><Text style={styles.stateIcon}>{error ? '!' : '⌂'}</Text></View>
          <Text style={styles.stateTitle}>{error ? 'We couldn’t load listings' : 'No properties just yet'}</Text>
          <Text style={styles.stateText}>{error || 'New property listings will appear here when they become available.'}</Text>
          <Pressable style={styles.retryButton} onPress={onRetry}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

export default function App() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadProperties = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const items = await fetchProperties();
      setProperties(Array.isArray(items) ? items : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Check your internet connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadProperties(); }, [loadProperties]);

  const filteredProperties = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return properties;
    return properties.filter((item) =>
      [item.title, item.location, item.description].filter(Boolean).some((value) => value.toLowerCase().includes(term))
    );
  }, [properties, search]);

  const openProperty = async (id) => {
    setDetailLoading(true);
    setError('');
    try {
      const property = await fetchProperty(id);
      setSelectedProperty(property);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load property details. Please try again.');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
      {selectedProperty ? (
        <PropertyDetails property={selectedProperty} onBack={() => setSelectedProperty(null)} />
      ) : (
        <View style={styles.screen}>
          <FlatList
            data={filteredProperties}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <PropertyCard property={item} index={index} onPress={() => openProperty(item.id)} />
            )}
            ListHeaderComponent={
              <View>
                <View style={styles.header}>
                  <View style={styles.brandRow}>
                    <View style={styles.brandMark}><Text style={styles.brandMarkText}>N</Text></View>
                    <View>
                      <Text style={styles.brandName}>NOBZO VERSE</Text>
                      <Text style={styles.brandCaption}>PROPERTY MANAGEMENT</Text>
                    </View>
                    <View style={styles.headerStatus}><View style={styles.statusDot} /><Text style={styles.headerStatusText}>EXPLORE</Text></View>
                  </View>
                  <Text style={styles.heroEyebrow}>FIND A PLACE TO CALL HOME</Text>
                  <Text style={styles.heading}>Spaces that feel{ '\n' }like <Text style={styles.headingAccent}>your own.</Text></Text>
                  <Text style={styles.subheading}>Discover properties selected to fit the way you want to live.</Text>
                  <View style={styles.searchBox}>
                    <Text style={styles.searchIcon}>⌕</Text>
                    <TextInput
                      value={search}
                      onChangeText={setSearch}
                      placeholder="Search by property or location"
                      placeholderTextColor="#929D95"
                      style={styles.searchInput}
                      returnKeyType="search"
                      clearButtonMode="while-editing"
                    />
                  </View>
                </View>
                <View style={styles.sectionHeader}>
                  <View>
                    <Text style={styles.sectionEyebrow}>EXPLORE OUR COLLECTION</Text>
                    <Text style={styles.sectionTitle}>Available properties</Text>
                  </View>
                  {!loading && !error && (
                    <View style={styles.countPill}><Text style={styles.countText}>{filteredProperties.length} LISTED</Text></View>
                  )}
                </View>
                {detailLoading && (
                  <View style={styles.inlineLoading}><ActivityIndicator color={palette.green} /><Text style={styles.inlineLoadingText}>Opening property…</Text></View>
                )}
              </View>
            }
            ListEmptyComponent={
              loading || error ? (
                <StateView loading={loading} error={error} onRetry={() => loadProperties()} />
              ) : (
                <StateView empty onRetry={() => { setSearch(''); loadProperties(); }} />
              )
            }
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadProperties(true)} tintColor={palette.green} />}
            showsVerticalScrollIndicator={false}
          />
          {!loading && !error && filteredProperties.length === 0 && properties.length > 0 && (
            <View style={styles.searchEmpty}><Text style={styles.searchEmptyText}>No matches. Try another search.</Text></View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.canvas },
  screen: { flex: 1, backgroundColor: palette.canvas },
  listContent: { paddingBottom: 30 },
  header: { backgroundColor: palette.white, paddingHorizontal: 22, paddingTop: 18, paddingBottom: 26, borderBottomLeftRadius: 26, borderBottomRightRadius: 26 },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  brandMark: { width: 39, height: 39, borderRadius: 12, backgroundColor: palette.green, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  brandMarkText: { color: palette.white, fontSize: 21, fontWeight: '800' },
  brandName: { color: palette.ink, fontSize: 13, fontWeight: '900', letterSpacing: 1.5 },
  brandCaption: { color: palette.muted, fontSize: 8, fontWeight: '700', letterSpacing: 1.2, marginTop: 3 },
  headerStatus: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', backgroundColor: palette.soft, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4C936C', marginRight: 6 },
  headerStatusText: { color: palette.green, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  heroEyebrow: { color: palette.green, fontSize: 9, fontWeight: '900', letterSpacing: 1.8, marginTop: 31 },
  heading: { color: palette.ink, fontSize: 34, lineHeight: 39, fontWeight: '800', letterSpacing: -1.2, marginTop: 9 },
  headingAccent: { color: palette.green },
  subheading: { color: palette.muted, fontSize: 13, lineHeight: 20, marginTop: 10, maxWidth: 300 },
  searchBox: { height: 51, borderWidth: 1, borderColor: palette.line, borderRadius: 13, backgroundColor: '#FAFBFA', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, marginTop: 23 },
  searchIcon: { color: palette.green, fontSize: 25, marginRight: 10 },
  searchInput: { flex: 1, color: palette.ink, fontSize: 13, paddingVertical: 0 },
  sectionHeader: { paddingHorizontal: 22, paddingTop: 25, paddingBottom: 15, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionEyebrow: { color: palette.muted, fontSize: 8, fontWeight: '900', letterSpacing: 1.5 },
  sectionTitle: { color: palette.ink, fontSize: 21, fontWeight: '800', marginTop: 5, letterSpacing: -0.4 },
  countPill: { backgroundColor: palette.soft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 2 },
  countText: { color: palette.green, fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  card: { marginHorizontal: 18, marginBottom: 17, backgroundColor: palette.white, borderRadius: 17, overflow: 'hidden', borderWidth: 1, borderColor: palette.line },
  cardPressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  cardImageWrap: { position: 'relative' },
  cardImage: { width: '100%', height: 205, backgroundColor: '#E8EDE9' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderIcon: { color: '#91A096', fontSize: 34, marginBottom: 4 },
  placeholderText: { color: palette.muted, fontSize: 12 },
  imageTag: { position: 'absolute', top: 13, left: 13, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6 },
  imageTagText: { color: palette.green, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  imageCount: { position: 'absolute', right: 12, bottom: 12, backgroundColor: 'rgba(23,33,29,0.72)', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6 },
  imageCountText: { color: palette.white, fontSize: 9, fontWeight: '700' },
  cardBody: { paddingHorizontal: 16, paddingTop: 15, paddingBottom: 16 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  propertyTitle: { flex: 1, color: palette.ink, fontSize: 16, lineHeight: 22, fontWeight: '800', letterSpacing: -0.2 },
  cardArrow: { color: palette.green, fontSize: 19, marginLeft: 8, marginTop: -2 },
  locationLine: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  locationPin: { color: palette.green, fontSize: 16, marginRight: 6 },
  locationText: { color: palette.muted, fontSize: 12, flex: 1 },
  cardFooter: { borderTopWidth: 1, borderTopColor: palette.line, marginTop: 15, paddingTop: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceCaption: { color: '#929D95', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  price: { color: palette.greenDark, fontSize: 17, fontWeight: '900', marginTop: 4 },
  viewDetails: { backgroundColor: palette.soft, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8 },
  viewDetailsText: { color: palette.green, fontSize: 10, fontWeight: '800' },
  stateContainer: { minHeight: 250, paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  stateIconWrap: { width: 48, height: 48, borderRadius: 16, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  stateIcon: { color: palette.green, fontSize: 23, fontWeight: '700' },
  stateTitle: { color: palette.ink, fontSize: 17, fontWeight: '800', textAlign: 'center', marginTop: 13 },
  stateText: { color: palette.muted, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  retryButton: { backgroundColor: palette.green, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 9, marginTop: 18 },
  retryText: { color: palette.white, fontSize: 12, fontWeight: '800' },
  detailTopBar: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 17, backgroundColor: palette.white, borderBottomWidth: 1, borderBottomColor: palette.line },
  backButton: { width: 35, height: 35, borderRadius: 11, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center' },
  backButtonText: { color: palette.green, fontSize: 26, lineHeight: 29 },
  detailTopTitle: { color: palette.ink, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  topBarSpacer: { width: 35 },
  detailScroll: { paddingBottom: 35 },
  detailHero: { position: 'relative' },
  detailImage: { width: '100%', height: 275, backgroundColor: '#E8EDE9' },
  detailImageLabel: { position: 'absolute', bottom: 14, left: 17, backgroundColor: 'rgba(23,33,29,0.72)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 7 },
  detailImageLabelText: { color: palette.white, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  thumbnails: { paddingHorizontal: 17, paddingVertical: 13, backgroundColor: palette.white },
  thumbnail: { width: 73, height: 59, borderRadius: 9, marginRight: 9, borderWidth: 2, borderColor: 'transparent' },
  thumbnailActive: { borderColor: palette.green },
  detailBody: { paddingHorizontal: 21, paddingTop: 23 },
  detailEyebrow: { color: palette.green, fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  detailTitle: { color: palette.ink, fontSize: 26, lineHeight: 33, fontWeight: '900', letterSpacing: -0.8, marginTop: 8 },
  detailPricePanel: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.line, borderRadius: 13, padding: 16, marginTop: 20 },
  detailPriceCaption: { color: palette.muted, fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  detailPrice: { color: palette.green, fontSize: 25, fontWeight: '900', marginTop: 5 },
  sectionDivider: { height: 1, backgroundColor: palette.line, marginTop: 24 },
  sectionHeading: { color: palette.ink, fontSize: 17, fontWeight: '900', marginTop: 22, marginBottom: 9 },
  description: { color: '#58645C', fontSize: 14, lineHeight: 23 },
  infoNote: { backgroundColor: palette.soft, borderRadius: 13, padding: 16, marginTop: 25 },
  infoNoteTitle: { color: palette.greenDark, fontSize: 13, fontWeight: '900' },
  infoNoteText: { color: '#5F7065', fontSize: 12, lineHeight: 19, marginTop: 6 },
  inlineLoading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingBottom: 12 },
  inlineLoadingText: { color: palette.muted, fontSize: 11, marginLeft: 8 },
  searchEmpty: { paddingHorizontal: 20, paddingVertical: 10, alignItems: 'center' },
  searchEmptyText: { color: palette.muted, fontSize: 12 },
  lightText: { color: palette.white }
});
