import React, { useEffect, useState } from 'react';
import { FlatList, Image, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CategoryChip from '../components/CategoryChip';
import ServiceCard from '../components/ServiceCard';
import { getCategories, getServices } from '../utils/api';


export default function Dashboard({ navigation }) {
    const [categories, setCategories] = useState([]);
    const [services, setServices] = useState([]);
    const [activeCat, setActiveCat] = useState(null);
    const [loading, setLoading] = useState(false);


    useEffect(() => { fetchCategories(); }, []);


    async function fetchCategories() {
        const cats = await getCategories();
        setCategories(cats);
        if (cats.length) selectCategory(cats[0]);
    }


    async function selectCategory(cat) {
        setActiveCat(cat);
        setLoading(true);
        const id = cat?.ServiceMasterID ?? cat?.Id ?? 1;
        const svcs = await getServices(id, 1, 10);
        setServices(svcs);
        setLoading(false);
    }


    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f6f6' }}>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
                <Image source={require('../../assets/banner.jpg')} style={styles.banner} />
                <Text style={styles.secTitle}>Our Services</Text>
                <FlatList data={categories} horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 18 }} keyExtractor={(i, idx) => String(i?.ServiceMasterID ?? i?.Id ?? idx)} renderItem={({ item }) => (
                    <CategoryChip title={item?.ServiceMasterName || item?.Name} active={activeCat?.ServiceMasterID === item?.ServiceMasterID} onPress={() => selectCategory(item)} />
                )} />


                <Text style={styles.secTitle}>Service Type</Text>
                <FlatList data={services} keyExtractor={(i, idx) => String(i?.ServiceID ?? i?.Id ?? idx)} renderItem={({ item }) => (
                    <ServiceCard item={item} onPress={() => navigation.navigate('ServiceDetail', { service: item })} />
                )} />
            </ScrollView>
        </SafeAreaView>
    )
}


const styles = StyleSheet.create({
    banner: { width: '100%', height: 150, borderRadius: 12, marginBottom: 16 },
    secTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 }
});