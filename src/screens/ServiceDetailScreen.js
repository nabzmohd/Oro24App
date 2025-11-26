import React, { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { getServiceDetails } from '../utils/api';
import { SafeAreaView } from 'react-native-safe-area-context';


export default function ServiceDetailScreen({ route, navigation }) {
    const service = route.params?.service;
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(false);


    useEffect(() => { fetchDetails(); }, []);


    async function fetchDetails() {
        if (!service) return;
        setLoading(true);
        const det = await getServiceDetails(service?.ServiceID ?? service?.Id);
        setDetails(det);
        setLoading(false);
    }


    return (
        <SafeAreaView style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
                <View style={styles.card}>
                    <View style={styles.headerRow}>
                        <Text style={styles.title}>{service?.ServiceName}</Text>
                        <Text style={styles.price}>฿ {service?.Charge ?? service?.Price ?? 'N/A'}</Text>
                    </View>


                    <Image source={{ uri: service?.ImageUrl || service?.Image }} style={styles.image} />


                    <Text style={styles.sectionTitle}>Service Description:</Text>
                    <Text style={styles.description}>{details?.Description ?? service?.Description ?? 'No description available.'}</Text>


                    <Text style={styles.sectionTitle}>What's Included:</Text>
                    <Text style={styles.description}>{details?.Inclusions ?? `- Bedrooms & Living Areas
                        - Kitchen
                        - Bathrooms
                        - Extras(upon request or additional charge)`}</Text>


                    <TouchableOpacity style={styles.addBtn}>
                        <Text style={styles.addBtnText}>＋ ADD</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}


const styles = StyleSheet.create({
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, elevation: 2 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { fontSize: 20, fontWeight: '700' },
    price: { fontSize: 20, fontWeight: '700' },
    image: { width: '100%', height: 200, marginTop: 12, borderRadius: 8 },
    sectionTitle: { fontWeight: '600', marginTop: 14, fontSize: 16 },
    description: { color: '#666', marginTop: 8, lineHeight: 20 },
    addBtn: { borderWidth: 2, borderColor: '#222', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
    addBtnText: { fontWeight: '700' }
});