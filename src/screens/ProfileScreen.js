// src/screens/ProfileScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen({ navigation }) {
  // static profile data per your request
  const name = 'John Doe';
  const email = 'johndoe@gmail.com';

  // attempt to use local avatar at assets/avatar.png, otherwise fallback to initials
  let avatarSource;
  try {
    avatarSource = require('../../assets/avatar.png');
  } catch (e) {
    avatarSource = null;
  }

  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            // remove stored token or any stored user info
            await AsyncStorage.removeItem('oro24_token');
            // if you stored other keys, remove them here as well
            // reset navigation to the Login screen (clears history)
            const parent = navigation.getParent(); // if nested inside tabs
            (parent ?? navigation).reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          } catch (err) {
            console.error('Logout error', err);
            Alert.alert('Error', 'Unable to logout. Please try again.');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.card}>
          {avatarSource ? (
            <Image source={avatarSource} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarInitial}>
                {name.split(' ').map(n => n[0]).slice(0, 2).join('')}
              </Text>
            </View>
          )}

          <View style={styles.info}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.email}>{email}</Text>
          </View>
        </View>

        <View style={styles.more}>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.logoutText}>Logout</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.note}>
            Profile settings and other items can go here.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f6f6f6' },
  container: { padding: 20 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    flexDirection: 'row',
    elevation: 2,
  },
  avatar: { width: 84, height: 84, borderRadius: 42, marginRight: 16, resizeMode: 'cover' },
  avatarPlaceholder: { backgroundColor: '#ddd', justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 22, color: '#555', fontWeight: '700' },
  info: { flex: 1 },
  name: { fontSize: 20, fontWeight: '700' },
  email: { fontSize: 14, color: '#666', marginTop: 6 },
  more: { marginTop: 24, alignItems: 'center' },
  logoutBtn: {
    backgroundColor: '#b08a2f',
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { color: '#fff', fontWeight: '700' },
  note: { color: '#666', marginTop: 12, textAlign: 'center' },
});
