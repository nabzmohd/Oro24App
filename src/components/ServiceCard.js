// src/components/ServiceCard.js
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function ServiceCard({ item, onPress }) {
    // Prefer PrimaryImage, then other possible fields, then a local fallback.
    const remoteImage = item?.PrimaryImage || item?.ImageUrl || item?.Image || null;

    // imageSource must be either { uri: remoteImage } or a local require()
    const imageSource = remoteImage
        ? { uri: remoteImage }
        : require('../../assets/service.jpg'); // local fallback

    const priceLabel =
        item?.BasePrice !== undefined && item?.BasePrice !== null
            ? `AED ${item.BasePrice}${item?.PricingUnit ? ` / ${item.PricingUnit}` : ''}`
            : 'N/A';

    const duration = item?.EstimatedDuration ?? '—';
    const teamSize = item?.TeamSize ?? '—';
    const propertyType = item?.PropertyType ?? '';

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
            <View style={{
                flexDirection: 'row',
            }} >
                <Image source={imageSource} style={styles.image} />

                <View style={styles.body}>
                    <View style={styles.rowTop}>

                        {item?.ServiceMasterName ? (
                            <View style={styles.masterNameWrap}>
                                <Text style={styles.masterNameText}>Premium</Text>
                            </View>
                        ) : null}
                        <View>
                            <Text style={{ textAlign: 'right', fontSize: 10 }}>From only* </Text>
                            <Text style={styles.price} numberOfLines={1}>
                                AED {item.BasePrice}
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.title} numberOfLines={2}>
                        {item?.ServiceName ?? item?.Title ?? 'Service'}
                    </Text>
                    <Text style={styles.desc} numberOfLines={2}>
                        {item?.Description ?? item?.ShortDescription ?? ''}
                    </Text>
                </View>
            </View>
            <View style={{borderWidth:0.2,marginVertical:10,borderColor:'#D4D4D4'}}></View>
            <View style={styles.badgesRow}>
                <View style={styles.badge}>
                     <Ionicons name="time-outline"  size={10} />
                    <Text style={styles.badgeText}>Duration: {duration}</Text>
                </View>
                <View style={styles.badge}>
                     <Ionicons name="person-outline"  size={10} />
                    <Text style={styles.badgeText}>{teamSize} persons</Text>
                </View>
                {propertyType ? (
                    <View style={styles.badge}>
                     <Ionicons name="home-outline"  size={10} />
                        <Text style={styles.badgeText}>{propertyType}</Text>
                    </View>
                ) : null}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        padding: 10,
        marginBottom: 12,
        elevation: 2,
    },
    image: {
        width: 110,
        height: 110,
        backgroundColor: '#eee',
        borderRadius: 12,
    },
    body: {
        flex: 1,
        padding: 12,
        justifyContent: 'space-between',
    },
    rowTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    title: {
        fontWeight: '700',
        fontSize: 14,
        flex: 1,
        marginRight: 8,
    },
    price: {
        textAlign: 'right',
        color: '#222',
        fontWeight: '700',
        minWidth: 80,
    },
    masterNameWrap: {
        backgroundColor: '#b08a2f',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    masterNameText: {
        fontSize: 12,
        color: '#fff',
    },
    desc: {
        color: '#666',
        marginTop: 6,
        fontSize: 12
    },
    badgesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 18,
        backgroundColor: '#f2f2f2',
        marginRight: 6,
        flexDirection:'row',
        justifyContent:'center',alignItems:'center'
    },
    badgeText: {
        color: '#666',
        marginLeft:5,
        fontSize: 10,
    },

});
