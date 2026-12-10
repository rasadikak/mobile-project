import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {ApiError} from '../../services/apiClient';
import {
  clearAuthToken,
  getAuthToken,
  saveAuthToken,
} from '../../services/secureStorage';
import {
  fetchCurrentUserWithToken,
  loginWithDummyJson,
  registerWithDummyJson,
  type LoginResult,
} from './authApi';
import type {
  AuthState,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from './types';

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  restoringSession: true,
  authLoading: false,
  registerLoading: false,
  error: null,
  registrationMessage: null,
};

export const loginThunk = createAsyncThunk<
  LoginResult,
  LoginRequest,
  {rejectValue: string}
>('auth/login', async (credentials, {rejectWithValue}) => {
  try {
    const result = await loginWithDummyJson(credentials);
    await saveAuthToken(result.user.username, result.token);
    return result;
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Unable to sign in.',
    );
  }
});

export const registerThunk = createAsyncThunk<
  AuthUser,
  RegisterRequest,
  {rejectValue: string}
>('auth/register', async (payload, {rejectWithValue}) => {
  try {
    return await registerWithDummyJson(payload);
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : 'Unable to register account.',
    );
  }
});

export const restoreSessionThunk = createAsyncThunk<
  LoginResult | null,
  void,
  {rejectValue: string}
>('auth/restoreSession', async () => {
  const stored = await getAuthToken();
  if (!stored) {
    return null;
  }

  try {
    const user = await fetchCurrentUserWithToken(stored.token);
    return {user, token: stored.token};
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      await clearAuthToken();
      return null;
    }
    // If token validation fails due to expiry/server error, clear stale session
    await clearAuthToken();
    return null;
  }
});

export const logoutThunk = createAsyncThunk('auth/logout', async () => {
  await clearAuthToken();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    clearRegistrationMessage(state) {
      state.registrationMessage = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loginThunk.pending, state => {
        state.authLoading = true;
        state.error = null;
        state.registrationMessage = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.authLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.authLoading = false;
        state.error = action.payload ?? 'Sign in failed. Please try again.';
      })
      .addCase(registerThunk.pending, state => {
        state.registerLoading = true;
        state.error = null;
        state.registrationMessage = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.registerLoading = false;
        state.registrationMessage = `Account created for ${action.payload.username}. Please sign in.`;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.registerLoading = false;
        state.error =
          action.payload ?? 'Registration failed. Please try again.';
      })
      .addCase(restoreSessionThunk.pending, state => {
        state.restoringSession = true;
      })
      .addCase(restoreSessionThunk.fulfilled, (state, action) => {
        state.restoringSession = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(restoreSessionThunk.rejected, state => {
        state.restoringSession = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutThunk.fulfilled, state => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const {clearAuthError, clearRegistrationMessage} = authSlice.actions;
export default authSlice.reducer;
