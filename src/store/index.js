import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import createIndexedDBStorage from 'redux-persist-indexeddb-storage';

import productsReducer from './slices/productsSlice';
import postsReducer from './slices/postsSlice';
import filtersReducer from './slices/filtersSlice';
import settingsReducer from './slices/settingsSlice';
import uiReducer from './slices/uiSlice';
import authReducer from './slices/authSlice';

const storage = createIndexedDBStorage('AMZWebDB');

const rootReducer = combineReducers({
  products: productsReducer,
  posts: postsReducer,
  filters: filtersReducer,
  settings: settingsReducer,
  ui: uiReducer,
  auth: authReducer,
});

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['products', 'posts', 'settings', 'auth', 'filters'],
  blacklist: ['ui'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }),
  devTools: import.meta.env.DEV,
});

export const persistor = persistStore(store);