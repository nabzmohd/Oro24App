// src/screens/LoginScreen.js
import React, { useContext, useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Image,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { login } from '../utils/api';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthContext } from '../../App';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const REMEMBER_KEY = 'oro24_remember';

export default function LoginScreen() {
    const [email, setEmail] = useState('test_oro@yopmail.com');
    const [password, setPassword] = useState('*123@Abc');
    const [loading, setLoading] = useState(false);

    // new states
    const [secure, setSecure] = useState(true); // show/hide password
    const [remember, setRemember] = useState(false); // remember checkbox

    const auth = useContext(AuthContext);

    // load remembered credentials if any
    useEffect(() => {
        (async () => {
            try {
                const raw = await AsyncStorage.getItem(REMEMBER_KEY);
                if (raw) {
                    const data = JSON.parse(raw);
                    if (data?.email) setEmail(data.email);
                    if (data?.password) setPassword(data.password);
                    setRemember(true);
                }
            } catch (e) {
                console.warn('Failed to load remembered credentials', e);
            }
        })();
    }, []);

    const toggleRemember = async () => {
        const newVal = !remember;
        setRemember(newVal);
        if (!newVal) {
            // if user unchecked, remove stored credentials
            try {
                await AsyncStorage.removeItem(REMEMBER_KEY);
            } catch (e) {
                console.warn('Failed to remove remembered credentials', e);
            }
        } else {
            // if checking and we have current values, save them
            try {
                await AsyncStorage.setItem(REMEMBER_KEY, JSON.stringify({ email, password }));
            } catch (e) {
                console.warn('Failed to save remembered credentials', e);
            }
        }
    };

    // ensure saved credentials stay in sync when user edits fields while remember=true
    useEffect(() => {
        if (!remember) return;
        const t = setTimeout(async () => {
            try {
                await AsyncStorage.setItem(REMEMBER_KEY, JSON.stringify({ email, password }));
            } catch (e) {
                console.warn('Failed to update remembered credentials', e);
            }
        }, 300);
        return () => clearTimeout(t);
    }, [email, password, remember]);

    const handleLogin = async () => {
        setLoading(true);
        try {
            const result = await login(email, password); // may return structured result or throw
            // sign in via context (auth.signIn handles storing token/profile)
            await auth.signIn(result);
            // no manual navigation needed; auth state triggers navigation change
        } catch (err) {
            console.log('Login error raw:', err);

            // default message
            let userMessage = 'Login failed. Please try again.';

            // helper to check for Bad Request (400) patterns
            const isBadRequest = (e) => {
                if (!e) return false;
                // if it's a Response-like object
                if (typeof e === 'object' && ('status' in e) && Number(e.status) === 400) return true;
                // common server error shapes
                if (e?.title && typeof e.title === 'string' && e.title.toLowerCase().includes('bad request')) return true;
                if (e?.message && typeof e.message === 'string' && e.message.toLowerCase().includes('bad request')) return true;
                // sometimes the error comes as a JSON object (the user-provided example)
                if (e?.status && Number(e.status) === 400) return true;
                return false;
            };

            // If it's exactly a 400 / Bad Request -> show Invalid credentials
            if (isBadRequest(err)) {
                userMessage = 'Invalid credentials. Please check your email and password.';
            } else if (err && typeof err === 'object') {
                // try common fields for server messages
                if (err?.message && typeof err.message === 'string') {
                    userMessage = err.message;
                } else if (err?.Message && typeof err.Message === 'string') {
                    userMessage = err.Message;
                } else if (err?.data && (err.data?.Message || err.data?.message)) {
                    userMessage = err.data.Message ?? err.data.message;
                } else {
                    // fallback to stringified object for debugging-friendly message (shorten it)
                    try {
                        const s = JSON.stringify(err);
                        userMessage = s.length > 200 ? s.slice(0, 200) + '...' : s;
                    } catch (e2) {
                        userMessage = String(err);
                    }
                }
            } else if (typeof err === 'string') {
                userMessage = err;
            }

            Alert.alert('Login failed', userMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
                <Image source={require('../../assets/logo.jpeg')} style={styles.logo} />
                <Text style={styles.title}>LOGIN</Text>
                <View style={styles.form}>
                    <TextInput
                        placeholder="E-mail"
                        value={email}
                        onChangeText={setEmail}
                        style={styles.input}
                        placeholderTextColor="#bfbfbf"
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    {/* password row with eye icon */}
                    <View style={styles.passwordRow}>
                        <TextInput
                            placeholder="Password"
                            value={password}
                            onChangeText={setPassword}
                            style={[styles.input, styles.passwordInput]}
                            placeholderTextColor="#bfbfbf"
                            secureTextEntry={secure}
                            autoCapitalize="none"
                        />
                        <TouchableOpacity
                            style={styles.eyeBtn}
                            onPress={() => setSecure((s) => !s)}
                            activeOpacity={0.7}
                        >
                            <MaterialCommunityIcons
                                name={secure ? 'eye-off-outline' : 'eye-outline'}
                                size={22}
                                color="#bfbfbf"
                            />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.rowBetween}>
                        <TouchableOpacity style={styles.checkboxRow} onPress={toggleRemember} activeOpacity={0.8}>
                            <View style={[styles.checkbox, remember && styles.checkboxChecked]}>
                                {remember ? (
                                    <MaterialCommunityIcons name="check" size={16} color="#fff" />
                                ) : null}
                            </View>
                            <Text style={styles.remember}>Remember Password</Text>
                        </TouchableOpacity>

                        <TouchableOpacity>
                            <Text style={styles.forgot}>Forgot Password</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[styles.cta, loading && { opacity: 0.8 }]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.ctaText}>LOGIN</Text>
                        )}
                    </TouchableOpacity>


                    <Text style={styles.register}>
                        Want to be a partner with <Text style={{ textDecorationLine: 'underline' }}>Register Now</Text>
                    </Text>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#2e2e2e' },
    container: { flex: 1, alignItems: 'center', padding: 20 },
    logo: { width: 220, height: 150, resizeMode: 'contain', marginVertical: 20 },
    title: { color: '#fff', fontSize: 28, marginVertical: 20, letterSpacing: 3 },
    form: { width: '90%', marginTop: 20 },

    input: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#666',
        borderRadius: 40,
        paddingVertical: 14,
        paddingHorizontal: 20,
        color: '#fff',
        marginBottom: 12,
    },

    /* password input row */
    passwordRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    passwordInput: {
        flex: 1,
        marginBottom: 12,
        // to keep same visual look ensure same height
    },
    eyeBtn: {
        position: 'absolute',
        right: 18,
        height: 48,
        width: 32,
        alignItems: 'center',
        bottom: 12,
        justifyContent: 'center',
    },

    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    checkboxRow: { flexDirection: 'row', alignItems: 'center' },

    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#bfbfbf',
        marginRight: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxChecked: {
        backgroundColor: '#b08a2f',
        borderColor: '#b08a2f',
    },

    remember: { color: '#d0d0d0' },
    forgot: { color: '#b08a2f' },
    cta: { backgroundColor: '#b08a2f', borderRadius: 40, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
    ctaText: { color: '#fff', fontWeight: '700', letterSpacing: 1 },
    register: { color: '#d0d0d0', textAlign: 'center', marginTop: 18 },
});
