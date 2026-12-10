import {apiRequest} from '../../services/apiClient';
import type {AuthUser, LoginRequest, RegisterRequest} from './types';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';

interface DummyJsonLoginResponse extends AuthUser {
  accessToken?: string;
  token?: string;
  refreshToken?: string;
}

export interface LoginResult {
  user: AuthUser;
  token: string;
}

export async function loginWithDummyJson(
  payload: LoginRequest,
): Promise<LoginResult> {
  const response = await apiRequest<DummyJsonLoginResponse>(
    `${DUMMYJSON_BASE_URL}/auth/login`,
    {
      method: 'POST',
      body: {
        username: payload.username,
        password: payload.password,
        expiresInMins: 60,
      },
    },
  );

  const token = response.accessToken ?? response.token;
  if (!token) {
    throw new Error('Authentication server did not return an access token.');
  }

  return {
    token,
    user: {
      id: response.id,
      username: response.username,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      image: response.image,
    },
  };
}

export async function registerWithDummyJson(
  payload: RegisterRequest,
): Promise<AuthUser> {
  const response = await apiRequest<AuthUser>(
    `${DUMMYJSON_BASE_URL}/users/add`,
    {
      method: 'POST',
      body: payload,
    },
  );

  return response;
}

export async function fetchCurrentUserWithToken(
  token: string,
): Promise<AuthUser> {
  return apiRequest<AuthUser>(`${DUMMYJSON_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
