/**
 * Redux Store Index - Export tất cả slices và selectors
 */

// Slices
export { default as productsReducer } from './productsSlice';
export { default as postsReducer } from './postsSlice';
export { default as filtersReducer } from './filtersSlice';
export { default as settingsReducer } from './settingsSlice';
export { default as uiReducer } from './uiSlice';
export { default as authReducer } from './authSlice';
export { default as saleReducer } from './saleSlice';

// Products exports
export {
  PRODUCT_CATEGORIES,
  setAllProducts,
  setCategoryProducts,
  addProductToCategory,
  setCurrentProduct,
  clearCurrentProduct,
  setSelectedProduct,
  clearSelectedProduct,
  setRelatedProducts,
  clearRelatedProducts,
  clearAllCategories,
  resetProducts,
  selectAllProducts,
  selectCategoryProducts,
  selectCurrentProduct,
  selectSelectedProduct,
  selectRelatedProducts,
  selectAllCategoryProducts,
} from './productsSlice';

// Posts exports
export {
  setPosts,
  addPost,
  updatePost,
  deletePost,
  clearPosts,
  setEditingPost,
  updateEditingPost,
  clearEditingPost,
  resetPosts,
  selectPosts,
  selectEditingPost,
  selectPostsLoading,
  selectPostById,
} from './postsSlice';

// Filters exports
export {
  setCategory,
  setBrands as setFilterBrands,
  addBrand,
  removeBrand,
  setPriceRanges,
  addPriceRange,
  removePriceRange,
  setPriceRangeType,
  resetFilters,
  clearAllFilters,
  selectCategory,
  selectBrands as selectFilterBrands,
  selectPriceRanges,
  selectPriceRangeType,
  selectHasActiveFilters,
} from './filtersSlice';

// Settings exports
export {
  setBrands,
  setHomeConfig,
  updateHomeConfig,
  setHomeSettings,
  addHomeSetting,
  updateHomeSetting,
  deleteHomeSetting,
  resetSettings,
  selectBrands,
  selectHomeConfig,
  selectHomeSettings,
  selectHomeSettingById,
} from './settingsSlice';

// UI exports
export {
  setLoading,
  startLoading,
  stopLoading,
  setSidebarCollapsed,
  toggleSidebar,
  resetUI,
  selectIsLoading,
  selectLoadingMessage,
  selectSidebarCollapsed,
} from './uiSlice';

// Auth exports
export {
  login,
  logout,
  listenToAuthChanges,
  setUser,
  setAuthLoading,
  setAuthError,
  clearUser,
  resetAuth,
  selectUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAuthError,
} from './authSlice';

// Sale exports
export {
  setCurrentSale,
  clearCurrentSale,
  setSales,
  addSale,
  updateSale as updateSaleAction,
  deleteSale,
  resetSale,
  selectCurrentSale,
  selectSales,
  selectSaleById,
  selectActiveSale,
} from './saleSlice';
