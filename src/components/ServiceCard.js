// src/components/ServiceCard.js
import React, { useState, useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const DOMAIN = 'https://o24living.com';

export default function ServiceCard({ item, onPress }) {
    const [remoteFailed, setRemoteFailed] = useState(false);

    // Prefer PrimaryImage, then other possible fields, then null.
    const remoteImageRaw = item?.PrimaryImage || item?.ImageUrl || item?.Image || null;

    // Resolve remote image to a usable URI when possible
    const resolveRemoteUri = (val) => {
        if (!val) return null;
        try {
            if (typeof val !== 'string') return null;
            if (val.startsWith('http://') || val.startsWith('https://')) return val;
            if (val.startsWith('/')) return `${DOMAIN}${val}`;
            // if it's just a filename like '44-2025...jpg'
            // use the GetServiceImage endpoint used elsewhere in the app
            if (val.match(/\.(jpg|jpeg|png|webp|gif)$/i)) {
                return `${DOMAIN}/public/Services/GetServiceImage?file=${val}`;
            }
            // fallback: return as-is (may still work)
            return val;
        } catch {
            return val;
        }
    };

    const remoteUri = useMemo(() => resolveRemoteUri(remoteImageRaw), [remoteImageRaw]);

    // Choose final image source: remote if available and not failed, otherwise local fallback
    const showRemote = !!remoteUri && !remoteFailed;
    const imageSource = showRemote ? { uri: remoteUri } : require('../../assets/noimage.png');

    const duration = item?.EstimatedDuration ?? '—';
    const teamSize = item?.TeamSize ?? '—';
    const propertyType = item?.PropertyType ?? '';

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
            <View style={{ flexDirection: 'row' }}>
                <Image
                    source={imageSource}
                    style={styles.image}
                    onError={() => {
                        // if remote failed, switch to local fallback
                        if (!remoteFailed) setRemoteFailed(true);
                    }}
                // If remote later becomes available again and you want to retry, you can reset remoteFailed elsewhere
                />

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
                                AED {item?.BasePrice ?? 'N/A'}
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

            <View style={{ borderWidth: 0.2, marginVertical: 5, borderColor: '#D4D4D4' }} />

            <View style={styles.badgesRow}>
                <View style={styles.badge}>
                    <Ionicons name="time-outline" size={12} />
                    <Text style={styles.badgeText}>Duration: {duration}</Text>
                </View>
                <View style={styles.badge}>
                    <Ionicons name="person-outline" size={12} />
                    <Text style={styles.badgeText}>{teamSize} persons</Text>
                </View>
                {propertyType ? (
                    <View style={styles.badge}>
                        <Ionicons name="home-outline" size={12} />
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
        width: 100,
        height: 100,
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
        fontSize: 12,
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
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 2,
    },
    badgeText: {
        color: '#666',
        marginLeft: 5,
        fontSize: 10,
    },
});
