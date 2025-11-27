import React, { useState, useEffect } from 'react';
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
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
console.log(profile)

  useEffect(() => { loadProfile(); }, []);

  async function loadProfile() {
    try {
      const json = await AsyncStorage.getItem('oro24_profile');
console.log(
  'jsonjsonjsonjsonjsonjson',json
)

      if (json) {
        setProfile(JSON.parse(json));
      }
    } catch (e) {
      console.log("Profile load error", e);
    }
  }

  // If no data yet, show loader
  if (!profile) {
    return (
      <SafeAreaView style={styles.safeCenter}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  const fullName = `${profile.FirstName} ${profile.LastName}`.trim();
  const email = profile.CustomerEmail;
  const initials = `${profile.FirstName?.[0] ?? ''}${profile.LastName?.[0] ?? ''}`;

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            await AsyncStorage.removeItem('oro24_token');
            await AsyncStorage.removeItem('oro24_profile');

            const parent = navigation.getParent();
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
      
      {/* ---------- HEADING ---------- */}
      <Text style={styles.heading}>My Profile</Text>

      <View style={styles.container}>
        
        {/* ---------- BLACK HEADER CARD ---------- */}
        <View style={styles.blackCard}>
          <View style={styles.avatarBlack}>
            <Text style={styles.avatarBlackText}>{initials}</Text>
          </View>
          <View style={{ marginLeft: 16 }}>
            <Text style={styles.blackName}>{fullName}</Text>
            <Text style={styles.blackEmail}>{email}</Text>
          </View>
        </View>

        {/* ---------- WHITE DETAILS CARD ---------- */}
        <View style={styles.whiteCard}>

          <View style={styles.row}>
            <Text style={styles.label}>Full Name</Text>
            <Text style={styles.value}>{fullName}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{email}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Primary Number</Text>
            <Text style={styles.value}>{profile.PrimaryNumber ?? 'N/A'}</Text>
          </View>

          {/* LOGOUT BUTTON */}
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
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f6f6f6' },
  safeCenter: {
    flex: 1, justifyContent: 'center', alignItems: 'center'
  },

  heading: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 10,
    marginLeft: 20,
    color: '#111'
  },

  container: { padding: 20 },

  /* ---------- BLACK CARD ---------- */
  blackCard: {
    backgroundColor: '#000',
    borderRadius: 14,
    flexDirection: 'row',
    padding: 18,
    alignItems: 'center'
  },
  avatarBlack: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#444',
    justifyContent: 'center',
    alignItems: 'center'
  },
  avatarBlackText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700'
  },
  blackName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700'
  },
  blackEmail: {
    color: '#ccc',
    marginTop: 4
  },

  /* ---------- WHITE CARD ---------- */
  whiteCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    elevation: 2
  },

  row: {
    marginBottom: 12
  },
  label: {
    fontSize: 12,
    color: '#777',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 4
  },

  logoutBtn: {
    backgroundColor: '#b08a2f',
    paddingVertical: 12,
    borderRadius: 30,
    marginTop: 20,
    alignItems: 'center'
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16
  }
});

