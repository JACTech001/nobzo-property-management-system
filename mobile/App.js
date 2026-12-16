import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, Image, ImageBackground, Pressable, RefreshControl,
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fetchProperties, fetchProperty, registerUser, loginUser } from './src/api/client';

const palette = {
  green: '#245C46',
  white: '#FFFFFF',
  canvas: '#F5F7F4'
};

const heroSlides = [
  { image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1800&q=85', label: 'Contemporary architecture' },
  { image: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1800&q=85', label: 'Distinctive city buildings' },
  { image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1800&q=85', label: 'Modern residential living' },
  { image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85', label: 'Refined interior spaces' },
  { image: 'https://images.unsplash.com/photo-1600047509358-9dc75507daeb?auto=format&fit=crop&w=1800&q=85', label: 'Beautiful homes' }
];

const formatPrice = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })
    : String(value);
};

function LocationLine({ location, light = false }) {
  return (
    <View style={styles.locationLine}>
      <Ionicons name="location-outline" size={14} color={light ? palette.white : palette.green} style={styles.locationIcon} />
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
        <View style={styles.pageBrand}>
          <Text style={styles.pageBrandName}>NOBZO VERSE</Text>
          <Text style={styles.pageBrandCaption}>PROPERTY MANAGEMENT</Text>
        </View>
        <Pressable onPress={onBack} style={({ pressed }) => [styles.detailTopBackButton, pressed && styles.actionPressed]} accessibilityRole="button" accessibilityLabel="Back to properties">
          <Text style={styles.detailTopBackText}>BACK</Text>
          <Ionicons name="arrow-back" size={15} color={palette.green} />
        </Pressable>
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
          <Pressable style={({ pressed }) => [styles.retryButton, pressed && styles.actionPressed]} onPress={onRetry}>
            <Ionicons name="refresh" size={15} color={palette.white} />
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

function AuthScreen({ mode, setMode, onClose, onAuthenticated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setError('');
    if (mode === 'register' && !name.trim()) return setError('Please enter your full name.');
    if (!email.trim() || !password) return setError('Please enter your email and password.');
    setBusy(true);
    try {
      const result = mode === 'register' ? await registerUser({ name: name.trim(), email: email.trim().toLowerCase(), password }) : await loginUser({ email: email.trim().toLowerCase(), password });
      onAuthenticated(result);
    } catch (err) {
      const fields = err.response?.data?.errors;
      setError(fields ? Object.values(fields).flat().join(' ') : (err.response?.data?.message || 'Unable to complete your request.'));
    } finally { setBusy(false); }
  };
  return (
    <SafeAreaView style={styles.authScreen}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
      <View style={styles.authHeader}>
        <Text style={styles.authBrand}>NOBZO VERSE</Text>
        <Pressable onPress={onClose}><Ionicons name="close" size={24} color={palette.green} /></Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.authContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.authEyebrow}>PROPERTY MANAGEMENT</Text>
        <Text style={styles.authTitle}>{mode === 'register' ? 'Create your account' : 'Welcome back'}</Text>
        <Text style={styles.authSubtitle}>{mode === 'register' ? 'Sign up to get started.' : 'Log in to your account.'}</Text>
        {mode === 'register' && <View style={styles.authField}><Text style={styles.authLabel}>FULL NAME</Text><TextInput value={name} onChangeText={setName} placeholder="Full name" style={styles.authInput} autoCapitalize="words" /></View>}
        <View style={styles.authField}><Text style={styles.authLabel}>EMAIL ADDRESS</Text><TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" style={styles.authInput} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} /></View>
        <View style={styles.authField}>
          <Text style={styles.authLabel}>PASSWORD</Text>
          <View style={styles.authPasswordRow}>
            <TextInput value={password} onChangeText={setPassword} placeholder="Password" style={styles.authPasswordInput} secureTextEntry={!showPassword} autoCapitalize="none" autoCorrect={false} />
            <Pressable onPress={() => setShowPassword((visible) => !visible)} style={styles.authPasswordToggle} accessibilityRole="button" accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={palette.green} />
            </Pressable>
          </View>
        </View>
        {!!error && <Text style={styles.authError}>{error}</Text>}
        <Pressable disabled={busy} onPress={submit} style={styles.authSubmit}>{busy ? <ActivityIndicator color={palette.white} /> : <Text style={styles.authSubmitText}>{mode === 'register' ? 'CREATE ACCOUNT' : 'LOG IN'}</Text>}</Pressable>
        <View style={styles.authSwitchRow}><Text style={styles.authSwitchText}>{mode === 'register' ? 'Already have an account?' : "Don't have an account?"}</Text><Pressable onPress={() => { setError(''); setMode(mode === 'register' ? 'login' : 'register'); }}><Text style={styles.authSwitchAction}>{mode === 'register' ? 'Log in' : 'Sign up'}</Text></Pressable></View>
        <Text style={styles.authSecurityNote}>New accounts receive standard user access.</Text>
      </ScrollView>
    </SafeAreaView>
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
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [authMode, setAuthMode] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(slideTimer);
  }, []);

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
            <Ionicons name="close-circle" size={15} color={palette.green} />
          </Pressable>
        )}
      </View>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={19} color={palette.green} style={styles.searchIcon} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by title, location or description"
          placeholderTextColor={palette.green}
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
      {authMode ? <AuthScreen mode={authMode} setMode={setAuthMode} onClose={() => setAuthMode(null)} onAuthenticated={(result) => { setAuthUser({ ...result.user, token: result.token }); setAuthMode(null); }} /> : selectedProperty ? (
        <PropertyDetails property={selectedProperty} onBack={() => setSelectedProperty(null)} />
      ) : (
        <View style={styles.screen}>
          <FlatList
            ref={listRef}
            data={activeTab === 'account' ? [] : filteredProperties}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <PropertyCard property={item} index={index} onPress={() => openProperty(item.id)} />
            )}
            ListHeaderComponent={
              activeTab === 'home' ? (
                <View>
                  <ImageBackground
                    source={{ uri: heroSlides[activeHeroSlide].image }}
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
                        <View style={styles.authNavActions}>
                          {authUser ? <><Text style={styles.authNavGreeting} numberOfLines={1}>{authUser.name}</Text><Pressable onPress={() => setAuthUser(null)} style={styles.authNavButton}><Text style={styles.authNavButtonText}>LOG OUT</Text></Pressable></> : <><Pressable onPress={() => setAuthMode('login')} style={styles.authNavButton}><Text style={styles.authNavButtonText}>LOG IN</Text></Pressable><Pressable onPress={() => setAuthMode('register')} style={styles.authNavPrimary}><Text style={styles.authNavPrimaryText}>SIGN UP</Text></Pressable></>}
                        </View>
                      </View>
                      <View style={styles.heroCopy}>
                        <Text style={styles.heroEyebrow}>A PLACE TO CALL YOUR OWN</Text>
                        <Text style={styles.heading}>Find a place{'\n'}that feels like{'\n'}<Text style={styles.headingAccent}>yours.</Text></Text>
                        <Text style={styles.subheading}>Explore properties selected for the way you want to live.</Text>
                        <Pressable style={({ pressed }) => [styles.heroAction, pressed && styles.actionPressed]} onPress={() => { setActiveTab('properties'); listRef.current?.scrollToOffset({ offset: 0, animated: true }); }}>
                          <Text style={styles.heroActionText}>EXPLORE PROPERTIES</Text>
                          <Ionicons name="arrow-forward" size={15} color={palette.green} />
                        </Pressable>
                      </View>
                      <View style={styles.heroSlideControls}>
                        <View style={styles.heroSlideDots}>
                          {heroSlides.map((slide, index) => (
                            <Pressable
                              key={slide.image}
                              onPress={() => setActiveHeroSlide(index)}
                              style={[styles.heroSlideDot, activeHeroSlide === index && styles.heroSlideDotActive]}
                              accessibilityRole="button"
                              accessibilityLabel={`Show banner image ${index + 1}: ${slide.label}`}
                              accessibilityState={{ selected: activeHeroSlide === index }}
                            />
                          ))}
                        </View>
                      </View>
                    </View>
                  </ImageBackground>
                  {renderSearchSection()}
                  {renderListingsHeading()}
                </View>
              ) : activeTab === 'properties' ? (
                <View style={styles.propertiesPageHeader}>
                  <View style={styles.propertiesBrand}>
                    <Text style={styles.pageBrandName}>NOBZO VERSE</Text>
                    <Text style={styles.pageBrandCaption}>PROPERTY MANAGEMENT</Text>
                  </View>
                  <Text style={styles.propertiesPageTitle}>Properties</Text>
                  <Text style={styles.propertiesPageSubtitle}>Browse available properties and find the right space for you.</Text>
                  {renderSearchSection()}
                  {renderListingsHeading()}
                </View>
              ) : (
                <View style={styles.accountPage}>
                  <View style={styles.propertiesBrand}>
                    <Text style={styles.pageBrandName}>NOBZO VERSE</Text>
                    <Text style={styles.pageBrandCaption}>PROPERTY MANAGEMENT</Text>
                  </View>
                  <Text style={styles.propertiesPageTitle}>Account</Text>
                  {authUser ? (
                    <View style={styles.accountPanel}>
                      <View style={styles.accountAvatar}><Ionicons name="person-outline" size={27} color={palette.green} /></View>
                      <Text style={styles.accountName}>{authUser.name}</Text>
                      <Text style={styles.accountEmail}>{authUser.email}</Text>
                      <Text style={styles.accountRole}>{authUser.role || 'USER'}</Text>
                      <Pressable onPress={() => setAuthUser(null)} style={styles.accountLogout}>
                        <Text style={styles.accountLogoutText}>LOG OUT</Text>
                      </Pressable>
                    </View>
                  ) : (
                    <View style={styles.accountPanel}>
                      <View style={styles.accountAvatar}><Ionicons name="person-outline" size={27} color={palette.green} /></View>
                      <Text style={styles.accountName}>Welcome</Text>
                      <Text style={styles.accountDescription}>Log in or create an account to access your account.</Text>
                      <Pressable onPress={() => setAuthMode('login')} style={styles.accountPrimary}>
                        <Text style={styles.accountPrimaryText}>LOG IN</Text>
                      </Pressable>
                      <Pressable onPress={() => setAuthMode('register')} style={styles.accountSecondary}>
                        <Text style={styles.accountSecondaryText}>CREATE ACCOUNT</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              )
            }
            ListEmptyComponent={
              activeTab === 'account' ? null : loading || error ? (
                <StateView loading={loading} error={error} onRetry={() => loadProperties()} />
              ) : search.trim() ? (
                <View style={styles.noResults}>
                  <Ionicons name="search-outline" size={28} color={palette.green} />
                  <Text style={styles.stateTitle}>No matching properties</Text>
                  <Text style={styles.stateText}>Try a different property name, location or keyword.</Text>
                  <Pressable style={({ pressed }) => [styles.clearResultsButton, pressed && styles.actionPressed]} onPress={() => setSearch('')}>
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
              <Ionicons name={activeTab === 'home' ? "home" : "home-outline"} size={21} color={activeTab === 'home' ? palette.green : palette.green} />
              <Text style={[styles.bottomNavigationText, activeTab === 'home' && styles.bottomNavigationTextActive]}>HOME</Text>
              <View style={[styles.bottomNavigationIndicator, activeTab === 'home' && styles.bottomNavigationIndicatorActive]} />
            </Pressable>
            <Pressable
              onPress={() => { setActiveTab('properties'); listRef.current?.scrollToOffset({ offset: 0, animated: true }); }}
              style={styles.bottomNavigationItem}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'properties' }}
            >
              <Ionicons name={activeTab === 'properties' ? "business" : "business-outline"} size={21} color={activeTab === 'properties' ? palette.green : palette.green} />
              <Text style={[styles.bottomNavigationText, activeTab === 'properties' && styles.bottomNavigationTextActive]}>PROPERTIES</Text>
              <View style={[styles.bottomNavigationIndicator, activeTab === 'properties' && styles.bottomNavigationIndicatorActive]} />
            </Pressable>
            <Pressable
              onPress={() => { setActiveTab('account'); listRef.current?.scrollToOffset({ offset: 0, animated: true }); }}
              style={styles.bottomNavigationItem}
              accessibilityRole="button"
              accessibilityState={{ selected: activeTab === 'account' }}
            >
              <Ionicons name={activeTab === 'account' ? "person" : "person-outline"} size={21} color={palette.green} />
              <Text style={[styles.bottomNavigationText, activeTab === 'account' && styles.bottomNavigationTextActive]}>ACCOUNT</Text>
              <View style={[styles.bottomNavigationIndicator, activeTab === 'account' && styles.bottomNavigationIndicatorActive]} />
            </Pressable>
          </View>
          {activeTab !== 'account' && !loading && !error && filteredProperties.length === 0 && properties.length > 0 && (
            <View style={styles.searchEmpty}><Text style={styles.searchEmptyText}>No matches. Try another search.</Text></View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.canvas },
  authScreen: { flex: 1, backgroundColor: palette.canvas },
  authHeader: { height: 62, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.white },
  authBrand: { color: palette.green, fontSize: 15, fontFamily: 'Georgia', fontWeight: 'bold', letterSpacing: 2 },
  authContent: { paddingHorizontal: 24, paddingTop: 48, paddingBottom: 50 },
  authEyebrow: { color: palette.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.7 },
  authTitle: { color: palette.green, fontSize: 30, fontFamily: 'Georgia', marginTop: 12 },
  authSubtitle: { color: palette.green, fontSize: 13, lineHeight: 20, marginTop: 9, marginBottom: 27 },
  authField: { marginBottom: 19 },
  authLabel: { color: palette.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginBottom: 9 },
  authInput: { height: 52, borderWidth: 1, borderColor: '#DCE5DE', borderRadius: 8, backgroundColor: palette.white, paddingHorizontal: 14, color: palette.green, fontSize: 14 },
  authPasswordRow: { height: 52, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#DCE5DE', borderRadius: 8, backgroundColor: palette.white },
  authPasswordInput: { flex: 1, height: '100%', paddingHorizontal: 14, color: palette.green, fontSize: 14 },
  authPasswordToggle: { height: '100%', paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  authError: { color: '#A40000', fontSize: 12, lineHeight: 18, marginBottom: 14 },
  authSubmit: { minHeight: 52, backgroundColor: palette.green, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 5 },
  authSubmitText: { color: palette.white, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  authSwitchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 24 },
  authSwitchText: { color: palette.green, fontSize: 12 },
  authSwitchAction: { color: palette.green, fontSize: 12, fontWeight: '900', textDecorationLine: 'underline' },
  authSecurityNote: { color: palette.green, opacity: 0.75, fontSize: 10, textAlign: 'center', marginTop: 25 },
  authNavActions: { flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 0 },
  authNavButton: { borderWidth: 1, borderColor: palette.white, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 8 },
  authNavButtonText: { color: palette.white, fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  authNavPrimary: { backgroundColor: palette.white, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 9 },
  authNavPrimaryText: { color: palette.green, fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  authNavGreeting: { color: palette.white, fontSize: 9, maxWidth: 65, fontWeight: '700' },
  screen: { flex: 1, backgroundColor: palette.canvas },
  listContent: { paddingBottom: 100 },
  bottomNavigation: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 66, backgroundColor: palette.white, borderTopWidth: 1, borderTopColor: palette.canvas, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingBottom: 5 },
  bottomNavigationItem: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center', gap: 4 },
  bottomNavigationText: { color: palette.green, fontSize: 10, fontWeight: '700', letterSpacing: 1.1 },
  bottomNavigationTextActive: { color: palette.green },
  bottomNavigationIndicator: { width: 20, height: 2, backgroundColor: 'transparent', marginTop: 7 },
  bottomNavigationIndicatorActive: { backgroundColor: palette.green },
  heroBanner: { height: 410, width: '100%', backgroundColor: palette.green },
  heroBannerImage: { resizeMode: 'cover' },
  heroShade: { flex: 1, backgroundColor: 'transparent', paddingHorizontal: 24, paddingTop: 25, paddingBottom: 30, justifyContent: 'space-between' },
  heroCopy: { maxWidth: 340, paddingBottom: 2 },
  heroSlideControls: { position: 'absolute', right: 18, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 9 },
  heroSlideDots: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 2 },
  heroSlideDot: { width: 6, height: 6, borderRadius: 4, backgroundColor: palette.white, opacity: 0.65 },
  heroSlideDotActive: { width: 18, opacity: 1, backgroundColor: palette.white },
  searchArea: { backgroundColor: palette.white, paddingHorizontal: 22, paddingTop: 19, paddingBottom: 17 },
  searchHeadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  searchLabel: { color: palette.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  clearSearchButton: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  clearSearchText: { color: palette.green, fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  searchHint: { color: palette.green, fontSize: 10, marginTop: 8 },
  propertiesPageHeader: { backgroundColor: palette.canvas, paddingTop: 25 },
  accountPage: { flex: 1, backgroundColor: palette.canvas, paddingTop: 25 },
  accountPanel: { marginHorizontal: 22, marginTop: 24, backgroundColor: palette.white, padding: 22, alignItems: 'center' },
  accountAvatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: palette.canvas, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  accountName: { color: palette.green, fontSize: 21, fontFamily: 'Georgia', marginTop: 3 },
  accountEmail: { color: palette.green, fontSize: 12, marginTop: 7 },
  accountRole: { color: palette.green, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginTop: 12 },
  accountDescription: { color: palette.green, fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8, marginBottom: 20 },
  accountPrimary: { width: '100%', minHeight: 48, backgroundColor: palette.green, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  accountPrimaryText: { color: palette.white, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  accountSecondary: { width: '100%', minHeight: 48, borderWidth: 1, borderColor: palette.green, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  accountSecondaryText: { color: palette.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  accountLogout: { width: '100%', minHeight: 46, borderWidth: 1, borderColor: palette.green, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  accountLogoutText: { color: palette.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  propertiesBrand: { paddingHorizontal: 22, marginBottom: 15 },
  pageBrand: { flexShrink: 1 },
  pageBrandName: { color: palette.green, fontSize: 16, fontFamily: 'Georgia', fontWeight: 'bold', letterSpacing: 2.4 },
  pageBrandCaption: { color: palette.green, fontSize: 8, fontWeight: '700', letterSpacing: 1.8, marginTop: 5 },
  propertiesPageTitle: { color: palette.green, fontFamily: 'Georgia', fontSize: 34, fontWeight: 'normal', marginTop: 7, paddingHorizontal: 22 },
  propertiesPageSubtitle: { color: palette.green, fontSize: 13, lineHeight: 20, marginTop: 7, paddingHorizontal: 22, marginBottom: 5 },
  noResults: { minHeight: 220, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  clearResultsButton: { marginTop: 17, paddingVertical: 12, paddingHorizontal: 18, backgroundColor: palette.canvas, borderRadius: 9, minHeight: 42, justifyContent: 'center' },
  clearResultsText: { color: palette.green, fontSize: 12, fontWeight: '700' },
  heroAction: { alignSelf: 'flex-start', backgroundColor: palette.white, paddingHorizontal: 18, paddingVertical: 14, marginTop: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 9, minHeight: 48, elevation: 2 },
  heroActionText: { color: palette.green, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  navigationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandRow: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  brandName: { color: palette.white, fontSize: 18, fontFamily: 'Georgia', fontWeight: 'bold', letterSpacing: 2.4, textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  brandCaption: { color: palette.white, fontSize: 8, fontWeight: '700', letterSpacing: 1.8, marginTop: 5, textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  heroEyebrow: { color: palette.white, fontSize: 9, fontWeight: '800', letterSpacing: 1.8, marginTop: 0, marginBottom: 2, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  heading: { color: palette.white, fontSize: 35, lineHeight: 42, fontFamily: 'Georgia', fontWeight: 'normal', letterSpacing: -0.7, marginTop: 10, textShadowColor: 'rgba(0,0,0,0.85)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 5 },
  headingAccent: { color: palette.white, fontStyle: 'italic' },
  subheading: { color: palette.white, fontSize: 13, lineHeight: 20, marginTop: 11, maxWidth: 285, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.85)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  searchBox: { height: 52, borderBottomWidth: 1, borderBottomColor: palette.canvas, backgroundColor: palette.white, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 2, marginTop: 25 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: palette.green, fontSize: 14, paddingVertical: 0 },
  sectionHeader: { paddingHorizontal: 22, paddingTop: 25, paddingBottom: 15, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionEyebrow: { color: palette.green, fontSize: 9, fontWeight: '600', letterSpacing: 1.7 },
  sectionTitle: { color: palette.green, fontSize: 23, fontFamily: 'Georgia', fontWeight: 'normal', marginTop: 6, letterSpacing: -0.3 },
  countPill: { backgroundColor: palette.canvas, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, marginBottom: 2 },
  countText: { color: palette.green, fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  card: { marginHorizontal: 18, marginBottom: 25, backgroundColor: palette.white, overflow: 'hidden' },
  cardPressed: { opacity: 0.92, transform: [{ scale: 0.995 }] },
  actionPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  cardImageWrap: { position: 'relative' },
  cardImage: { width: '100%', height: 205, backgroundColor: palette.canvas },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderIcon: { color: palette.green, fontSize: 34, marginBottom: 4 },
  placeholderText: { color: palette.green, fontSize: 12 },
  imageTag: { position: 'absolute', top: 13, left: 13, backgroundColor: palette.white, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6 },
  imageTagText: { color: palette.green, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  imageCount: { position: 'absolute', right: 12, bottom: 12, backgroundColor: palette.green, borderRadius: 6, paddingHorizontal: 9, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 5 },
  imageCountText: { color: palette.white, fontSize: 9, fontWeight: '700' },
  cardBody: { paddingHorizontal: 16, paddingTop: 15, paddingBottom: 16 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  propertyTitle: { flex: 1, color: palette.green, fontSize: 19, lineHeight: 26, fontFamily: 'Georgia', fontWeight: 'normal', letterSpacing: -0.2 },
  locationLine: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  locationIcon: { marginRight: 5 },
  locationText: { color: palette.green, fontSize: 12, flex: 1 },
  cardFooter: { borderTopWidth: 1, borderTopColor: palette.canvas, marginTop: 15, paddingTop: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceCaption: { color: palette.green, fontSize: 9, fontWeight: '600', letterSpacing: 1.2 },
  price: { color: palette.green, fontSize: 18, fontWeight: '700', marginTop: 5 },
  viewDetailsAction: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  viewDetailsText: { color: palette.green, fontSize: 9, fontWeight: '700', letterSpacing: 1.1 },
  stateContainer: { minHeight: 250, paddingHorizontal: 32, alignItems: 'center', justifyContent: 'center' },
  stateIconWrap: { width: 48, height: 48, borderRadius: 16, backgroundColor: palette.canvas, alignItems: 'center', justifyContent: 'center', marginBottom: 13 },
  stateIcon: { color: palette.green, fontSize: 23, fontWeight: '700' },
  stateTitle: { color: palette.green, fontSize: 17, fontWeight: '800', textAlign: 'center', marginTop: 13 },
  stateText: { color: palette.green, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  retryButton: { backgroundColor: palette.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 23, paddingVertical: 13, minHeight: 46, borderRadius: 10, marginTop: 18, elevation: 2 },
  retryText: { color: palette.white, fontSize: 12, fontWeight: '800' },
  detailTopBar: { minHeight: 66, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 17, backgroundColor: palette.white, borderBottomWidth: 1, borderBottomColor: palette.canvas },
  detailTopBackButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: 'transparent' },
  detailTopBackText: { color: palette.green, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  detailTopTitle: { color: palette.green, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  detailScroll: { paddingBottom: 35 },
  detailHero: { position: 'relative' },
  detailImage: { width: '100%', height: 275, backgroundColor: palette.canvas },
  detailImageLabel: { position: 'absolute', bottom: 14, left: 17, backgroundColor: palette.green, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 7 },
  detailImageLabelText: { color: palette.white, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  thumbnails: { paddingHorizontal: 17, paddingVertical: 13, backgroundColor: palette.white },
  thumbnail: { width: 73, height: 59, borderRadius: 9, marginRight: 9, borderWidth: 2, borderColor: 'transparent' },
  thumbnailActive: { borderColor: palette.green },
  detailBody: { paddingHorizontal: 21, paddingTop: 23 },
  detailEyebrow: { color: palette.green, fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  detailTitle: { color: palette.green, fontSize: 29, lineHeight: 37, fontFamily: 'Georgia', fontWeight: 'normal', letterSpacing: -0.5, marginTop: 9 },
  detailPricePanel: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.canvas, borderRadius: 12, paddingHorizontal: 17, paddingVertical: 16, marginTop: 20 },
  detailPriceCaption: { color: palette.green, fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
  detailPrice: { color: palette.green, fontSize: 26, fontWeight: '900' },
  sectionDivider: { height: 1, backgroundColor: palette.canvas, marginTop: 24 },
  sectionHeading: { color: palette.green, fontSize: 21, fontFamily: 'Georgia', fontWeight: 'normal', marginTop: 22, marginBottom: 10 },
  description: { color: palette.green, fontSize: 14, lineHeight: 23 },
  infoNote: { backgroundColor: palette.canvas, padding: 18, marginTop: 25 },
  infoNoteTitle: { color: palette.green, fontSize: 13, fontWeight: '900' },
  infoNoteText: { color: palette.green, fontSize: 12, lineHeight: 19, marginTop: 6 },
  inlineLoading: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingBottom: 12 },
  inlineLoadingText: { color: palette.green, fontSize: 11, marginLeft: 8 },
  searchEmpty: { paddingHorizontal: 20, paddingVertical: 10, alignItems: 'center' },
  searchEmptyText: { color: palette.green, fontSize: 12 },
  lightText: { color: palette.white }
});
