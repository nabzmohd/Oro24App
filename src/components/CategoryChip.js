// src/components/CategoryChip.js
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CategoryChip({ title = '', active, onPress, iconUrl }) {
  const [remoteFailed, setRemoteFailed] = useState(false);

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

  // choose whether to show remote icon: only if iconUrl exists and remote didn't fail
  const showRemote = !!iconUrl && !remoteFailed;

  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.active]}>
      <View style={styles.left}>
        {showRemote ? (
          <Image
            source={{ uri: iconUrl }}
            style={styles.icon}
            onError={() => {
              // remote load failed (404, network, unsupported format) -> fallback to local
              setRemoteFailed(true);
            }}
            // optional: onLoad={() => setRemoteFailed(false)} // not necessary but can reset on success
          />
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
    flexDirection: 'column',
  },
  active: { backgroundColor: '#333' },
  left: { marginRight: 0, marginBottom: 6 },
  icon: { width: 36, height: 36, resizeMode: 'contain' },
  text: { color: '#333', fontSize: 12, textAlign: 'center' },
  textActive: { color: '#fff' },
});
