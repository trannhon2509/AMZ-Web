import { createSlice } from '@reduxjs/toolkit';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { message } from 'antd';

const initialState = { user: null, loading: false, error: null };

const ERROR_MESSAGES = {
  'auth/wrong-password': 'Sai tài khoản hoặc mật khẩu',
  'auth/user-not-found': 'Sai tài khoản hoặc mật khẩu',
  'auth/invalid-credential': 'Sai tài khoản hoặc mật khẩu',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => { state.user = action.payload; state.loading = false; state.error = null; },
    setAuthLoading: (state, action) => { state.loading = action.payload; },
    setAuthError: (state, action) => { state.error = action.payload; state.loading = false; },
    clearUser: (state) => { state.user = null; state.error = null; state.loading = false; },
    resetAuth: () => initialState,
  },
});

export const login = (email, password) => async (dispatch) => {
  try {
    dispatch(setAuthLoading(true));
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    dispatch(setUser({ uid: user.uid, email: user.email, displayName: user.displayName }));
  } catch (error) {
    message.error(ERROR_MESSAGES[error.code] || error.message);
    dispatch(setAuthError(error.message));
  }
};

export const logout = () => async (dispatch) => {
  try {
    await signOut(auth);
    dispatch(clearUser());
  } catch (error) {
    dispatch(setAuthError(error.message));
  }
};

export const listenToAuthChanges = () => (dispatch) => {
  return auth.onAuthStateChanged((user) => {
    if (user) dispatch(setUser({ uid: user.uid, email: user.email, displayName: user.displayName }));
    else dispatch(clearUser());
  });
};

export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => !!state.auth.user;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;

export const { setUser, setAuthLoading, setAuthError, clearUser, resetAuth } = authSlice.actions;

export default authSlice.reducer;
