import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getServiceDetails } from '../utils/api';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ServiceDetailScreen({ route }) {
  const serviceParam = route.params?.service;
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [failedImages, setFailedImages] = useState(new Set());
  const carouselRef = useRef(null);

  useEffect(() => {
    fetchDetails();
  }, []);

  async function fetchDetails() {
    if (!serviceParam) return;
    setLoading(true);
    try {
      const det = await getServiceDetails(serviceParam?.ServiceID ?? serviceParam?.Id);
      setDetails(det || null);
      // reset failed images when loading new details
      setFailedImages(new Set());
    } catch (err) {
      console.warn('Failed to load service details', err);
      setDetails(null);
    } finally {
      setLoading(false);
    }
  }

  const buildImageUrl = (pathOrFilename) => {
    if (!pathOrFilename) return null;
    if (pathOrFilename.startsWith('http://') || pathOrFilename.startsWith('https://')) {
      return pathOrFilename;
    }
    if (pathOrFilename.startsWith('/')) {
      return `https://o24living.com${pathOrFilename}`;
    }
    return `https://o24living.com/public/Services/GetServiceImage?file=${pathOrFilename}`;
  };

  const mainService =
    details?.Service && Array.isArray(details.Service) && details.Service.length
      ? details.Service[0]
      : serviceParam || null;

  const images = React.useMemo(() => {
    if (!details) return [];
    if (Array.isArray(details.ServiceImages) && details.ServiceImages.length) {
      return details.ServiceImages.map((img) =>
        buildImageUrl(img?.ImageURL || img?.ImageUrl || img?.Url)
      );
    }
    if (mainService?.PrimaryImage) {
      return [buildImageUrl(mainService.PrimaryImage)];
    }
    const remote = serviceParam?.PrimaryImage || serviceParam?.ImageUrl || serviceParam?.Image;
    if (remote) return [buildImageUrl(remote)];
    return [];
  }, [details, mainService, serviceParam]);

  const features = details?.ServiceFeatures ?? [];

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length) {
      setActiveImage(viewableItems[0].index ?? 0);
    }
  }).current;

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  // helper to mark an index as failed
  const markImageFailed = (index) => {
    setFailedImages((prev) => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ padding: 10 }}>
        <View style={styles.card}>

          {/* HEADER */}
          <View style={styles.headerRow}>
            <Text style={styles.title} numberOfLines={2}>
              {mainService?.ServiceName ?? mainService?.Title ?? 'Service'}
            </Text>
            <Text style={styles.price}>AED {mainService?.BasePrice ?? 'N/A'}</Text>
          </View>

          {/* IMAGE CAROUSEL */}
          <View style={{ marginTop: 12 }}>
            {images.length ? (
              <View>
                <FlatList
                  ref={carouselRef}
                  data={images}
                  keyExtractor={(i, idx) => `${i}-${idx}`}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  onViewableItemsChanged={onViewableItemsChanged}
                  viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
                  renderItem={({ item, index }) => {
                    // choose remote or fallback local based on failedImages
                    const useLocalFallback = failedImages.has(index);
                    const source = useLocalFallback ? require('../../assets/noimage.png') : { uri: item };

                    return (
                      <Image
                        source={source}
                        style={styles.image}
                        resizeMode="cover"
                        onError={() => {
                          // if remote failed, mark this index so next render uses local fallback
                          markImageFailed(index);
                        }}
                      />
                    );
                  }}
                />

                {/* DOTS */}
                <View style={styles.dotsRow}>
                  {images.map((_, i) => (
                    <View
                      key={`dot-${i}`}
                      style={[styles.dot, i === activeImage ? styles.dotActive : styles.dotInactive]}
                    />
                  ))}
                </View>
              </View>
            ) : (
              <Image source={require('../../assets/service.jpg')} style={styles.image} />
            )}
          </View>

          {/* DESCRIPTION */}
          <Text style={styles.sectionTitle}>Service Description:</Text>
          <Text style={styles.description}>
            {mainService?.Description ??
              details?.Service?.[0]?.Description ??
              'No description available.'}
          </Text>

          {/* FEATURES — alphabetical (a., b., c.) */}
          <Text style={[styles.sectionTitle, { marginTop: 12 }]}>What's Included:</Text>

          <View style={{ marginTop: 6, marginLeft: 10 }}>
            {features.length ? (
              features.map((f, index) => {
                const label = String.fromCharCode(97 + index); // a, b, c...
                return (
                  <View key={`feat-${index}`} style={styles.listRow}>
                    <Text style={styles.listLabel}>{label}.</Text>
                    <Text style={styles.listText}>
                      {f?.FeatureName ?? f?.FeatureDescription}
                    </Text>
                  </View>
                );
              })
            ) : (
              <Text style={{ color: '#666' }}>No features available.</Text>
            )}
          </View>

          {/* ADD BUTTON */}
          <TouchableOpacity style={styles.addBtn}>
            <Ionicons name="add-circle-outline" size={20} />
            <Text style={styles.addBtnText}>ADD</Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, elevation: 2 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700', flex: 1, marginRight: 8 },
  price: { fontSize: 16, fontWeight: '700', color: '#222' },

  image: { width: SCREEN_WIDTH - 50, height: 180, borderRadius: 8, marginBottom: 6 },

  sectionTitle: { fontWeight: '600', marginTop: 14, fontSize: 16 },
  description: { color: '#666', marginTop: 8, lineHeight: 18, fontSize: 12 },

  // alphabetical list
  listRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  listLabel: { fontWeight: '700', fontSize: 12, marginRight: 6, color: '#444', width: 16 },
  listText: { flex: 1, color: '#555', fontSize: 12 },

  // ADD button
  addBtn: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#222',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  addBtnText: { marginLeft: 10, fontWeight: '700', fontSize: 16, color: '#222' },

  // dots
  dotsRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 4 },
  dotActive: { backgroundColor: '#222' },
  dotInactive: { backgroundColor: '#ddd' },
});
