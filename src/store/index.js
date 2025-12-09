import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import createIndexedDBStorage from 'redux-persist-indexeddb-storage';
import { encryptTransform } from 'redux-persist-transform-encrypt';

import productsReducer from './slices/productsSlice';
import postsReducer from './slices/postsSlice';
import filtersReducer from './slices/filtersSlice';
import settingsReducer from './slices/settingsSlice';
import uiReducer from './slices/uiSlice';
import authReducer from './slices/authSlice';
import saleReducer from './slices/saleSlice';
import { firebaseApi } from './api/firebaseApi';

const storage = createIndexedDBStorage('AMZWebDB');

const rootReducer = combineReducers({
  products: productsReducer,
  posts: postsReducer,
  filters: filtersReducer,
  settings: settingsReducer,
  ui: uiReducer,
  auth: authReducer,
  sale: saleReducer,
  [firebaseApi.reducerPath]: firebaseApi.reducer,
});

const persistConfig = {
  key: 'root',
  storage,
  whitelist: [
    'products',
    'posts',
    'filters',
    'settings',
    'auth',
    'sale',
  ],
  blacklist: ['ui', firebaseApi.reducerPath],
  transforms: [
    encryptTransform({
      secretKey: import.meta.env.VITE_PERSIST_SECRET_KEY || 'default-secret-key',
    }),
  ],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }).concat(firebaseApi.middleware),
  devTools: import.meta.env.DEV,
});

export const persistor = persistStore(store);