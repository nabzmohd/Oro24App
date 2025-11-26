
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CategoryChip({ title = '', active, onPress, iconUrl }) {
  // Pre-require local images (cannot use dynamic require at runtime)
  const localIcons = {
    cleaning: require('../../assets/cleaning.png'),
    laundry: require('../../assets/laundry.png'),
    movers: require('../../assets/movers.png'),
    pest: require('../../assets/pestcontrol.png'),
    services: require('../../assets/services.png'), // fallback
  };

  // Choose a local icon based on the title text
  const getLocalIcon = (t) => {
    if (!t) return localIcons.services;
    const lower = t.toLowerCase();

    if (lower.includes('clean')) return localIcons.cleaning;
    if (lower.includes('laund')) return localIcons.laundry;
    if (lower.includes('mover') || lower.includes('pack')) return localIcons.movers;
    if (lower.includes('pest')) return localIcons.pest;

    // fallback
    return localIcons.services;
  };

  const localSource = getLocalIcon(title);

  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.active]}>
      <View style={styles.left}>
        {!iconUrl ? (
          <Image source={{ uri: iconUrl }} style={styles.icon} />
        ) : (
          <Image source={localSource} style={styles.icon} />
        )}
      </View>

      <Text style={[styles.text, active && styles.textActive]} numberOfLines={1}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#fff',
    marginRight: 10,
    alignItems: 'center',
  },
  active: { backgroundColor: '#333' },
  left: { marginRight: 8 },
  icon: { width: 28, height: 28, resizeMode: 'contain' },
  text: { color: '#333',fontSize:12 ,marginTop:5},
  textActive: { color: '#fff' },
});
