import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, Image, ImageBackground, Pressable, RefreshControl,
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
      <Ionicons name="location-outline" size={14} color={light ? palette.white : palette.muted} style={styles.locationIcon} />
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
            <Text style={styles.placeholderText}>Image coming soon</Text>
          </View>
        )}
        <View style={styles.imageCount}>
          <Ionicons name="images-outline" size={12} color={palette.white} />
          <Text style={styles.imageCountText}>{property.images?.length || 0} photos</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTitleRow}>
          <Text style={styles.propertyTitle} numberOfLines={2}>{property.title}</Text>
        </View>
        <LocationLine location={property.location} />
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.priceCaption}>LISTING PRICE</Text>
            <Text style={styles.price}>{formatPrice(property.price)}</Text>
          </View>
          <View style={styles.viewDetailsAction}>
            <Text style={styles.viewDetailsText}>VIEW PROPERTY</Text>
            <Ionicons name="arrow-forward" size={14} color={palette.green} />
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
          <Ionicons name="chevron-back" size={21} color={palette.green} />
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
                  <Text style={styles.placeholderText}>No property image available</Text>
            </View>
          )}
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
          <Ionicons name={error ? 'alert-circle-outline' : 'home-outline'} size={32} color={palette.green} />
          <Text style={styles.stateTitle}>{error ? 'We couldn’t load listings' : 'No properties just yet'}</Text>
          <Text style={styles.stateText}>{error || 'New property listings will appear here when they become available.'}</Text>
          <Pressable style={styles.retryButton} onPress={onRetry}>
            <Ionicons name="refresh" size={15} color={palette.white} />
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
  const [activeTab, setActiveTab] = useState('home');
  const listRef = useRef(null);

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
      [item.title, item.location, item.description].filter((value) => typeof value === 'string').some((value) => value.toLowerCase().includes(term))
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

  const renderSearchSection = () => (
    <View style={styles.searchArea}>
      <View style={styles.searchHeadingRow}>
        <Text style={styles.searchLabel}>FIND A PROPERTY</Text>
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')} accessibilityRole="button" accessibilityLabel="Clear search" style={styles.clearSearchButton}>
            <Text style={styles.clearSearchText}>CLEAR</Text>
            <Ionicons name="close-circle" size={15} color={palette.muted} />
          </Pressable>
        )}
      </View>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={19} color={palette.muted} style={styles.searchIcon} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by title, location or description"
          placeholderTextColor="#929D95"
          style={styles.searchInput}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search properties"
        />
      </View>
      <Text style={styles.searchHint}>Try a property name, area or keyword.</Text>
    </View>
  );

  const renderListingsHeading = () => (
    <View style={styles.sectionHeader}>
      <View>
        <Text style={styles.sectionEyebrow}>{activeTab === 'home' ? 'EXPLORE OUR COLLECTION' : 'AVAILABLE TO EXPLORE'}</Text>
        <Text style={styles.sectionTitle}>{search.trim() ? 'Search results' : 'Available properties'}</Text>
      </View>
      {!loading && !error && (
        <View style={styles.countPill}><Text style={styles.countText}>{filteredProperties.length} {filteredProperties.length === 1 ? 'PROPERTY' : 'PROPERTIES'}</Text></View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
      {selectedProperty ? (
        <PropertyDetails property={selectedProperty} onBack={() => setSelectedProperty(null)} />
      ) : (
        <View style={styles.screen}>
          <FlatList
            ref={listRef}
            data={filteredProperties}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <PropertyCard property={item} index={index} onPress={() => openProperty(item.id)} />
            )}
            ListHeaderComponent={
              activeTab === 'home' ? (
                <View>
                  <ImageBackground
                    source={{ uri: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1800&q=85' }}
                    style={styles.heroBanner}
                    imageStyle={styles.heroBannerImage}
                  >
                    <View style={styles.heroShade}>
                      <View style={styles.navigationRow}>
                        <View style={styles.brandRow}>
                          <View>
                            <Text style={styles.brandName}>NOBZO VERSE</Text>
                            <Text style={styles.brandCaption}>PROPERTY MANAGEMENT</Text>
                          </View>
                        </View>
                        <View style={styles.navigationLinks}>
                          <Pressable onPress={() => { setActiveTab('home'); setSearch(''); listRef.current?.scrollToOffset({ offset: 0, animated: true }); }} style={styles.navigationButton} accessibilityRole="button">
                            <Ionicons name="home-outline" size={14} color={palette.white} />
                            <Text style={styles.navigationText}>Home</Text>
                          </Pressable>
                          <Pressable onPress={() => { setActiveTab('properties'); setSearch(''); listRef.current?.scrollToOffset({ offset: 0, animated: true }); }} style={[styles.navigationButton, styles.navigationButtonActive]} accessibilityRole="button">
                            <Ionicons name="business-outline" size={14} color={palette.white} />
                            <Text style={styles.navigationText}>Properties</Text>
                          </Pressable>
                        </View>
                      </View>
                      <View style={styles.heroCopy}>
                        <Text style={styles.heroEyebrow}>PROPERTY MANAGEMENT, MADE SIMPLE</Text>
                        <Text style={styles.heading}>Find a place{ '\\n' }that feels like <Text style={styles.headingAccent}>yours.</Text></Text>
                        <Text style={styles.subheading}>Explore homes and spaces selected for the way you want to live.</Text>
                        <Pressable style={styles.heroAction} onPress={() => { setActiveTab('properties'); listRef.current?.scrollToOffset({ offset: 0, animated: true }); }}>
                          <Text style={styles.heroActionText}>EXPLORE PROPERTIES</Text>
                          <Ionicons name="arrow-forward" size={15} color={palette.greenDark} />
                        </Pressable>
                      </View>
                    </View>
                  </ImageBackground>
                  {renderSearchSection()}
                  {renderListingsHeading()}
                </View>
              ) : (
                <View style={styles.propertiesPageHeader}>
                  <Text style={styles.propertiesEyebrow}>NOBZO VERSE</Text>
                  <Text style={styles.propertiesPageTitle}>Properties</Text>
                  <Text style={styles.propertiesPageSubtitle}>Browse available properties and find the right space for you.</Text>
                  {renderSearchSection()}
                  {renderListingsHeading()}
                </View>
              )
            }
            ListEmptyComponent={
              loading || error ? (
                <StateView loading={loading} error={error} onRetry={() => loadProperties()} />
              ) : search.trim() ? (
                <View style={styles.noResults}>
                  <Ionicons name="search-outline" size={28} color={palette.muted} />
                  <Text style={styles.stateTitle}>No matching properties</Text>
                  <Text style={styles.stateText}>Try a different property name, location or keyword.</Text>
                  <Pressable style={styles.clearResultsButton} onPress={() => setSearch('')}>
                    <Text style={styles.clearResultsText}>Clear search</Text>
                  </Pressable>
                </View>
              ) : (
                <StateView empty onRetry={() => loadProperties()} />
              )
            }
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadProperties(true)} tintColor={palette.green} />}
            showsVerticalScrollIndicator={false}
          />
          <View style={styles.bottomNavigation}>
            <Pressable
              onPress={() => { setActiveTab('home'); listRef.current?.scrollToOffset({ offset: 0, animated: true }); }}
              style={styles.bottomNavigationItem}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'home' }}
            >
              <Ionicons name={activeTab === 'home' ? "home" : "home-outline"} size={21} color={activeTab === 'home' ? palette.greenDark : palette.muted} />
              <Text style={[styles.bottomNavigationText, activeTab === 'home' && styles.bottomNavigationTextActive]}>HOME</Text>
              <View style={[styles.bottomNavigationIndicator, activeTab === 'home' && styles.bottomNavigationIndicatorActive]} />
            </Pressable>
            <Pressable
              onPress={() => { setActiveTab('properties'); listRef.current?.scrollToOffset({ offset: 0, animated: true }); }}
              style={styles.bottomNavigationItem}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'properties' }}
            >
              <Ionicons name={activeTab === 'properties' ? "business" : "business-outline"} size={21} color={activeTab === 'properties' ? palette.greenDark : palette.muted} />
              <Text style={[styles.bottomNavigationText, activeTab === 'properties' && styles.bottomNavigationTextActive]}>PROPERTIES</Text>
              <View style={[styles.bottomNavigationIndicator, activeTab === 'properties' && styles.bottomNavigationIndicatorActive]} />
            </Pressable>
          </View>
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
  listContent: { paddingBottom: 100 },
  bottomNavigation: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 66, backgroundColor: palette.white, borderTopWidth: 1, borderTopColor: palette.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingBottom: 5 },
  bottomNavigationItem: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center', gap: 4 },
  bottomNavigationText: { color: palette.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.1 },
  bottomNavigationTextActive: { color: palette.greenDark },
  bottomNavigationIndicator: { width: 20, height: 2, backgroundColor: 'transparent', marginTop: 7 },
  bottomNavigationIndicatorActive: { backgroundColor: palette.green },
  heroBanner: { height: 410, width: '100%', backgroundColor: '#24372E' },
  heroBannerImage: { resizeMode: 'cover' },
  heroShade: { flex: 1, backgroundColor: 'rgba(12, 22, 17, 0.43)', paddingHorizontal: 23, paddingTop: 22, paddingBottom: 34, justifyContent: 'space-between' },
  heroCopy: { maxWidth: 340, paddingBottom: 4 },
  searchArea: { backgroundColor: palette.white, paddingHorizontal: 22, paddingTop: 19, paddingBottom: 17 },
  searchHeadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  searchLabel: { color: palette.greenDark, fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  clearSearchButton: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  clearSearchText: { color: palette.muted, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  searchHint: { color: palette.muted, fontSize: 10, marginTop: 8 },
  propertiesPageHeader: { backgroundColor: palette.canvas, paddingTop: 25 },
  propertiesEyebrow: { color: palette.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.8, paddingHorizontal: 22 },
  propertiesPageTitle: { color: palette.ink, fontFamily: 'Georgia', fontSize: 34, fontWeight: 'normal', marginTop: 7, paddingHorizontal: 22 },
  propertiesPageSubtitle: { color: palette.muted, fontSize: 13, lineHeight: 20, marginTop: 7, paddingHorizontal: 22, marginBottom: 5 },
  noResults: { minHeight: 220, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  clearResultsButton: { marginTop: 17, paddingVertical: 10, paddingHorizontal: 16, backgroundColor: palette.soft },
  clearResultsText: { color: palette.greenDark, fontSize: 12, fontWeight: '700' },
  heroAction: { alignSelf: 'flex-start', backgroundColor: '#E0CBAA', paddingHorizontal: 15, paddingVertical: 12, marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroActionText: { color: palette.greenDark, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  navigationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandRow: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  navigationLinks: { flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  navigationButton: { paddingVertical: 9, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 5 },
  navigationButtonActive: { borderBottomWidth: 1, borderBottomColor: '#E0CBAA' },
  navigationText: { color: palette.white, fontSize: 11, fontWeight: '600' },
  brandName: { color: palette.white, fontSize: 19, fontFamily: 'Georgia', fontWeight: 'bold', letterSpacing: 2.2 },
  brandCaption: { color: 'rgba(255,255,255,0.82)', fontSize: 8, fontWeight: '600', letterSpacing: 2.1, marginTop: 5 },
  heroEyebrow: { color: '#E0CBAA', fontSize: 9, fontWeight: '700', letterSpacing: 2.1, marginTop: 0 },
  heading: { color: palette.white, fontSize: 38, lineHeight: 47, fontFamily: 'Georgia', fontWeight: 'normal', letterSpacing: -0.8, marginTop: 13 },
  headingAccent: { color: '#E0CBAA', fontStyle: 'italic' },
  subheading: { color: 'rgba(255,255,255,0.9)', fontSize: 14, lineHeight: 23, marginTop: 13, maxWidth: 310 },
  searchBox: { height: 52, borderBottomWidth: 1, borderBottomColor: '#D9E0DA', backgroundColor: palette.white, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 2, marginTop: 25 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: palette.ink, fontSize: 14, paddingVertical: 0 },
  sectionHeader: { paddingHorizontal: 22, paddingTop: 25, paddingBottom: 15, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionEyebrow: { color: palette.muted, fontSize: 9, fontWeight: '600', letterSpacing: 1.7 },
  sectionTitle: { color: palette.ink, fontSize: 23, fontFamily: 'Georgia', fontWeight: 'normal', marginTop: 6, letterSpacing: -0.3 },
  countPill: { backgroundColor: palette.soft, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 2 },
  countText: { color: palette.green, fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  card: { marginHorizontal: 18, marginBottom: 25, backgroundColor: palette.white, overflow: 'hidden' },
  cardPressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  cardImageWrap: { position: 'relative' },
  cardImage: { width: '100%', height: 205, backgroundColor: '#E8EDE9' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderIcon: { color: '#91A096', fontSize: 34, marginBottom: 4 },
  placeholderText: { color: palette.muted, fontSize: 12 },
  imageTag: { position: 'absolute', top: 13, left: 13, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6 },
  imageTagText: { color: palette.green, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  imageCount: { position: 'absolute', right: 12, bottom: 12, backgroundColor: 'rgba(23,33,29,0.72)', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 5 },
  imageCountText: { color: palette.white, fontSize: 9, fontWeight: '700' },
  cardBody: { paddingHorizontal: 16, paddingTop: 15, paddingBottom: 16 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  propertyTitle: { flex: 1, color: palette.ink, fontSize: 19, lineHeight: 26, fontFamily: 'Georgia', fontWeight: 'normal', letterSpacing: -0.2 },
  locationLine: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  locationIcon: { marginRight: 5 },
  locationText: { color: palette.muted, fontSize: 12, flex: 1 },
  cardFooter: { borderTopWidth: 1, borderTopColor: palette.line, marginTop: 15, paddingTop: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceCaption: { color: '#7D8981', fontSize: 9, fontWeight: '600', letterSpacing: 1.2 },
  price: { color: palette.greenDark, fontSize: 18, fontWeight: '700', marginTop: 5 },
  viewDetailsAction: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  viewDetailsText: { color: palette.green, fontSize: 9, fontWeight: '700', letterSpacing: 1.1 },
  stateContainer: { minHeight: 250, paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  stateIconWrap: { width: 48, height: 48, borderRadius: 16, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  stateIcon: { color: palette.green, fontSize: 23, fontWeight: '700' },
  stateTitle: { color: palette.ink, fontSize: 17, fontWeight: '800', textAlign: 'center', marginTop: 13 },
  stateText: { color: palette.muted, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  retryButton: { backgroundColor: palette.green, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 22, paddingVertical: 11, borderRadius: 9, marginTop: 18 },
  retryText: { color: palette.white, fontSize: 12, fontWeight: '800' },
  detailTopBar: { height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 17, backgroundColor: palette.white, borderBottomWidth: 1, borderBottomColor: palette.line },
  backButton: { width: 35, height: 35, borderRadius: 11, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center' },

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
  detailTitle: { color: palette.ink, fontSize: 29, lineHeight: 37, fontFamily: 'Georgia', fontWeight: 'normal', letterSpacing: -0.5, marginTop: 9 },
  detailPricePanel: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.line, borderRadius: 13, padding: 16, marginTop: 20 },
  detailPriceCaption: { color: palette.muted, fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  detailPrice: { color: palette.green, fontSize: 25, fontWeight: '900', marginTop: 5 },
  sectionDivider: { height: 1, backgroundColor: palette.line, marginTop: 24 },
  sectionHeading: { color: palette.ink, fontSize: 21, fontFamily: 'Georgia', fontWeight: 'normal', marginTop: 22, marginBottom: 10 },
  description: { color: '#58645C', fontSize: 14, lineHeight: 23 },
  infoNote: { backgroundColor: palette.soft, padding: 18, marginTop: 25 },
  infoNoteTitle: { color: palette.greenDark, fontSize: 13, fontWeight: '900' },
  infoNoteText: { color: '#5F7065', fontSize: 12, lineHeight: 19, marginTop: 6 },
  inlineLoading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingBottom: 12 },
  inlineLoadingText: { color: palette.muted, fontSize: 11, marginLeft: 8 },
  searchEmpty: { paddingHorizontal: 20, paddingVertical: 10, alignItems: 'center' },
  searchEmptyText: { color: palette.muted, fontSize: 12 },
  lightText: { color: palette.white }
});
