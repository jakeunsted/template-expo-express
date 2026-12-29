import Constants from 'expo-constants';

function findApi(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/$/, '');

  // In development the app is loaded from your computer, so the API is at the same address.
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (__DEV__) return `http://${host ?? 'localhost'}:3001`;

  throw new Error('Set EXPO_PUBLIC_API_URL when you build the app for other people');
}

export const API_URL = findApi();
