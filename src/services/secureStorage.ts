import * as Keychain from 'react-native-keychain';

const AUTH_SERVICE = 'com.orbit.space.auth';

export interface StoredCredentials {
  username: string;
  token: string;
}

/**
 * Persists the authentication token in the OS Keychain / Keystore.
 * Tokens are never written to AsyncStorage or MMKV.
 */
export async function saveAuthToken(
  username: string,
  token: string,
): Promise<boolean> {
  const result = await Keychain.setGenericPassword(username, token, {
    service: AUTH_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  return Boolean(result);
}

/**
 * Reads the persisted authentication token from Keychain / Keystore.
 */
export async function getAuthToken(): Promise<StoredCredentials | null> {
  const credentials = await Keychain.getGenericPassword({
    service: AUTH_SERVICE,
  });

  if (!credentials) {
    return null;
  }

  return {
    username: credentials.username,
    token: credentials.password,
  };
}

/**
 * Clears the stored authentication token on logout or invalid session.
 */
export async function clearAuthToken(): Promise<boolean> {
  return Keychain.resetGenericPassword({
    service: AUTH_SERVICE,
  });
}
