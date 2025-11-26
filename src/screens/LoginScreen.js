import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { login } from '../utils/api';
import { SafeAreaView } from 'react-native-safe-area-context';
export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('test_oro@yopmail.com');
    const [password, setPassword] = useState('*123@Abc');
    const [loading, setLoading] = useState(false);
    const handleLogin = async () => {
        setLoading(true);
        try {
            await login(email, password);
            setLoading(false);
            // navigation.replace('Dashboard');
            navigation.replace('Main');
        } catch (err) {
            setLoading(false);
            alert(err.message || 'Login failed');
        }
    };
    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
                <Image source={require('../../assets/logo.jpg')} style={styles.logo} />
                <Text style={styles.title}>LOGIN</Text>
                <View style={styles.form}>
                    <TextInput placeholder="E-mail" value={email} onChangeText={setEmail} style={styles.input} placeholderTextColor="#bfbfbf" />
                    <TextInput placeholder="Password" value={password} onChangeText={setPassword} style={styles.input} placeholderTextColor="#bfbfbf" secureTextEntry />
                    <View style={styles.rowBetween}>
                        <View style={styles.checkboxRow}><View style={styles.checkbox} /><Text style={styles.remember}>Remember Password</Text></View>
                        <TouchableOpacity><Text style={styles.forgot}>Forgot Password</Text></TouchableOpacity>
                    </View>
                    <TouchableOpacity style={styles.cta} onPress={handleLogin} disabled={loading}>
                        <Text style={styles.ctaText}>{loading ? '...' : 'LOGIN'}</Text>
                    </TouchableOpacity>
                    <Text style={styles.register}>Want to be a partner with <Text style={{ textDecorationLine: 'underline' }}>Register Now</Text></Text>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}


const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#2e2e2e' },
    container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
    logo: { width: 220, height: 80, resizeMode: 'contain', marginBottom: 20 },
    title: { color: '#fff', fontSize: 28, marginBottom: 20, letterSpacing: 3 },
    form: { width: '100%' },
    input: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#666', borderRadius: 40, paddingVertical: 14, paddingHorizontal: 20, color: '#fff', marginBottom: 12 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    checkboxRow: { flexDirection: 'row', alignItems: 'center' },
    checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 1, borderColor: '#bfbfbf', marginRight: 8 },
    remember: { color: '#d0d0d0' },
    forgot: { color: '#b08a2f' },
    cta: { backgroundColor: '#b08a2f', borderRadius: 40, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
    ctaText: { color: '#fff', fontWeight: '700', letterSpacing: 1 },
    register: { color: '#d0d0d0', textAlign: 'center', marginTop: 18 }
});