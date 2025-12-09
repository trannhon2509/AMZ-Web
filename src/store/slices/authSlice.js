/**
 * Auth Slice - Quản lý xác thực người dùng
 */
import { createSlice } from '@reduxjs/toolkit';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { message } from 'antd';

const initialState = {
  user: null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.loading = false;
      state.error = null;
    },
    
    setAuthLoading: (state, action) => {
      state.loading = action.payload;
    },
    
    setAuthError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    
    clearUser: (state) => {
      state.user = null;
      state.error = null;
      state.loading = false;
    },
    
    resetAuth: () => initialState,
  },
});

// Thunk: Đăng nhập
export const login = (email, password) => async (dispatch) => {
  try {
    dispatch(setAuthLoading(true));
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    dispatch(setUser({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
    }));
  } catch (error) {
    const errorMessages = {
      'auth/wrong-password': 'Sai tài khoản hoặc mật khẩu',
      'auth/user-not-found': 'Sai tài khoản hoặc mật khẩu',
      'auth/invalid-credential': 'Sai tài khoản hoặc mật khẩu',
    };
    
    message.error(errorMessages[error.code] || error.message);
    dispatch(setAuthError(error.message));
  }
};

// Thunk: Đăng xuất
export const logout = () => async (dispatch) => {
  try {
    await signOut(auth);
    dispatch(clearUser());
  } catch (error) {
    dispatch(setAuthError(error.message));
  }
};

// Thunk: Lắng nghe thay đổi auth state
export const listenToAuthChanges = () => (dispatch) => {
  return auth.onAuthStateChanged((user) => {
    if (user) {
      dispatch(setUser({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      }));
    } else {
      dispatch(clearUser());
    }
  });
};

// Selectors
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => !!state.auth.user;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;

export const {
  setUser,
  setAuthLoading,
  setAuthError,
  clearUser,
  resetAuth,
} = authSlice.actions;

export default authSlice.reducer;
