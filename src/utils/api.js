import AsyncStorage from '@react-native-async-storage/async-storage';


const LOGIN_URL = 'https://oro24world.com/api/customertoken/withoutOTP';
const GET_CATEGORIES_URL = 'https://o24living.com/api/public/Services/GetServiceMaster';
const GET_SERVICES_URL = 'https://o24living.com/api/public/Services/GetServices';
const GET_SERVICE_DETAILS_URL = 'https://o24living.com/api/public/Services/GetServiceDetails';
const APP_ID = 'KYCTY';

async function fetchWithTimeout(resource, options = {}, timeout = 15000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(resource, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

export async function login(email, password, opts = { saveProfile: true, timeout: 15000 }) {
  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const payload = {
    email,
    password,
    IPAddress: '',
    Version: '1.0.0',
    Platform: Platform.OS,
  };

  try {
    const res = await fetchWithTimeout(
      LOGIN_URL,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-App-Id': APP_ID },
        body: JSON.stringify(payload),
      },
      opts.timeout
    );

    // try parse JSON, fallback to text for error messages
    let json;
    try {
      json = await res.json();
    } catch (err) {
      const text = await res.text().catch(() => '');
      throw new Error(`Invalid JSON response: ${text || res.statusText || res.status}`);
    }

    if (!res.ok) {
      // common server shapes: json.message or json.Message or json.data.Message
      const serverMessage =
        json?.message || json?.Message || json?.data?.Message || JSON.stringify(json);
      throw new Error(serverMessage);
    }

    // success: save token and profile separately
    // sample response shape:
    // { status: 'Success', token: 'xxx', data: { CustomerID:..., CustomerEmail: ... } }
    const token = typeof json?.token === 'string' ? json.token : null;
    const profile = json?.data ?? null;

    if (token) {
      await AsyncStorage.setItem('oro24_token', token);
    } else {
      // fallback: keep the whole object if token missing
      await AsyncStorage.setItem('oro24_token', JSON.stringify(json));
    }

    if (opts.saveProfile && profile) {
      await AsyncStorage.setItem('oro24_profile', JSON.stringify(profile));
    }

    // return structured result
    return { token, profile, raw: json };
  } catch (err) {
    // normalize abort errors
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your internet connection and try again.');
    }
    // rethrow with consistent Error
    throw new Error(err.message || 'Login failed');
  }
}

export async function getCategories() {
const res = await fetch(GET_CATEGORIES_URL);
const json = await res.json();
// API shapes vary; handle common shapes
return Array.isArray(json) ? json : json?.data ?? json?.result ?? json ?? [];
}


export async function getServices(ServiceMasterID = 1, PageNumber = 1, PageSize = 10) {
const res = await fetch(GET_SERVICES_URL, {
method: 'POST',
headers: {'Content-Type': 'application/json'},
body: JSON.stringify({ServiceMasterID, PageNumber, PageSize}),
});
const json = await res.json();
return Array.isArray(json) ? json : json?.data ?? json?.result ?? json ?? [];
}


export async function getServiceDetails(ServiceID) {
const res = await fetch(GET_SERVICE_DETAILS_URL, {
method: 'POST',
headers: {'Content-Type': 'application/json'},
body: JSON.stringify({ServiceID}),
});
const json = await res.json();
return Array.isArray(json) ? json[0] : json?.data ?? json?.result ?? json ?? null;
}