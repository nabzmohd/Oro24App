import AsyncStorage from '@react-native-async-storage/async-storage';


const LOGIN_URL = 'https://oro24world.com/api/customertoken/withoutOTP';
const GET_CATEGORIES_URL = 'https://o24living.com/api/public/Services/GetServiceMaster';
const GET_SERVICES_URL = 'https://o24living.com/api/public/Services/GetServices';
const GET_SERVICE_DETAILS_URL = 'https://o24living.com/api/public/Services/GetServiceDetails';
const APP_ID = 'KYCTY';


export async function login(email, password) {
const payload = {email, password, IPAddress: '', Version: '', Platform: ''};
const res = await fetch(LOGIN_URL, {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'X-App-Id': APP_ID },
body: JSON.stringify(payload),
});
const json = await res.json();
if (!res.ok) throw new Error(json?.message || JSON.stringify(json));
// store whole response for demo
await AsyncStorage.setItem('oro24_token', JSON.stringify(json));
return json;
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