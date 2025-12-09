/**
 * UI Slice - Quản lý trạng thái UI
 * Gộp từ: loadingSlice
 */
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Trạng thái loading toàn cục
  isLoading: false,
  
  // Loading message (nếu cần hiển thị)
  loadingMessage: null,
  
  // Sidebar collapsed state
  sidebarCollapsed: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // === Loading ===
    setLoading: (state, action) => {
      if (typeof action.payload === 'boolean') {
        state.isLoading = action.payload;
      } else {
        state.isLoading = action.payload.isLoading;
        state.loadingMessage = action.payload.message || null;
      }
    },
    
    startLoading: (state, action) => {
      state.isLoading = true;
      state.loadingMessage = action.payload || null;
    },
    
    stopLoading: (state) => {
      state.isLoading = false;
      state.loadingMessage = null;
    },
    
    // === Sidebar ===
    setSidebarCollapsed: (state, action) => {
      state.sidebarCollapsed = action.payload;
    },
    
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    
    // Reset toàn bộ state
    resetUI: () => initialState,
  },
});

// Selectors
export const selectIsLoading = (state) => state.ui.isLoading;
export const selectLoadingMessage = (state) => state.ui.loadingMessage;
export const selectSidebarCollapsed = (state) => state.ui.sidebarCollapsed;

export const {
  setLoading,
  startLoading,
  stopLoading,
  setSidebarCollapsed,
  toggleSidebar,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;
