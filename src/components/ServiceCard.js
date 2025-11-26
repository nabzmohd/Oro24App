import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


export default function ServiceCard({ item, onPress }) {
    const image = item?.ImageUrl || item?.Image || null;
    return (
        <TouchableOpacity style={styles.card} onPress={onPress}>
            {image ? <Image source={{ uri: image }} style={styles.image} /> :
                <Image source={require('../../assets/service.jpg')} style={styles.image} />
            }
            <View style={styles.body}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={styles.title}>{item?.ServiceName || item?.Title}</Text>
                    <Text style={styles.price}>฿ {item?.BasePrice ?? item?.BasePrice ?? 'N/A'}</Text>
                </View>
                <Text style={styles.desc} numberOfLines={2}>{item?.ShortDescription || item?.Description}</Text>
                <View style={styles.badgesRow}>
                    <View style={styles.badge}><Text style={styles.badgeText}>Duration: 5-6 hours</Text></View>
                    <View style={styles.badge}><Text style={styles.badgeText}>3 Cleaners</Text></View>
                </View>
            </View>
        </TouchableOpacity>
    );
}


const styles = StyleSheet.create({
    card: { backgroundColor: '#fff', borderRadius: 12, flexDirection: 'row', overflow: 'hidden', marginBottom: 12, elevation: 2 },
    image: { width: 110, height: 110 },
    imagePlaceholder: { width: 110, height: 110, alignItems: 'center', justifyContent: 'center', backgroundColor: '#eee' },
    body: { flex: 1, padding: 12 },
    title: { fontWeight: '700', fontSize: 16 },
    price: { textAlign: 'right', color: '#222', fontWeight: '700' },
    desc: { color: '#666', marginTop: 6 },
    badgesRow: { flexDirection: 'row', marginTop: 8 },
    badge: { padding: 8, borderRadius: 18, backgroundColor: '#f2f2f2', marginRight: 8 },
    badgeText: { color: '#666' }
});