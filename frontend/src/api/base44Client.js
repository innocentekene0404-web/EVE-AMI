import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

//Create a client with authentication required
export const base44 = createClient({
  appId,
  token,
  functionsVersion,
  serverUrl: '',
  requiresAuth: false,
  appBaseUrl
});
console.log("APP PARAMS =", appParams);
console.log("APP ID =", appId);
console.log("APP ID =", appId);
console.log("FUNCTION VERSION =", functionsVersion);
console.log("APP URL =", appBaseUrl);