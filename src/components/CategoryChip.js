import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function CategoryChip({ title, active, onPress }) {
    return (
        <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.active]}>
            <Text style={[styles.text, active && styles.textActive]}>{title}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    chip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, backgroundColor: '#f2f2f2', marginRight: 10 },
    active: { backgroundColor: '#333' },
    text: { color: '#333' },
    textActive: { color: '#fff' }
});