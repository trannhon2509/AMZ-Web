import { createSlice, createSelector } from '@reduxjs/toolkit';
import { getCategoryGroup, FILTER_VALUES, BESTSELLER_VALUES, PRODUCT_DEFAULTS } from '../../constants';

const initialState = {
  items: [],
  bestSellerFilter: '',
  onSaleFilter: '',
  currentProduct: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setAllProducts: (state, action) => { state.items = action.payload; },
    setCurrentProduct: (state, action) => { state.currentProduct = action.payload; },
    clearCurrentProduct: (state) => { state.currentProduct = null; },
    setBestSellerFilter: (state, action) => {
      state.bestSellerFilter = state.bestSellerFilter === action.payload ? '' : action.payload;
    },
    setOnSaleFilter: (state, action) => {
      state.onSaleFilter = state.onSaleFilter === action.payload ? '' : action.payload;
    },
    resetFilters: (state) => { state.bestSellerFilter = ''; state.onSaleFilter = ''; },
    resetProducts: () => initialState,
  },
});

const selectProductsState = (state) => state.products;

export const selectAllProducts = createSelector(
  selectProductsState,
  (products) => products.items || []
);

export const selectProductsByCategory = (category) => createSelector(
  selectAllProducts,
  (products) => (!category || category === FILTER_VALUES.ALL_PRODUCTS) ? products : products.filter(p => p.category === category)
);

export const selectBestSellers = createSelector(
  selectAllProducts,
  (products) => products.filter((p) => p.isBestSeller === BESTSELLER_VALUES.YES)
);

export const selectOnSaleProducts = createSelector(
  selectAllProducts,
  (products) => products.filter((p) => parseFloat(p.salePercent) > 0)
);

export const selectBestSellerFilter = (state) => state.products.bestSellerFilter;
export const selectOnSaleFilter = (state) => state.products.onSaleFilter;
export const selectCurrentProduct = (state) => state.products.currentProduct;

export const selectFilteredBestSellers = createSelector(
  [selectBestSellers, selectBestSellerFilter],
  (products, filter) => filter ? products.filter((p) => getCategoryGroup(p.category) === filter) : products
);

export const selectFilteredOnSale = createSelector(
  [selectOnSaleProducts, selectOnSaleFilter],
  (products, filter) => filter ? products.filter((p) => getCategoryGroup(p.category) === filter) : products
);

export const selectProductById = (id) => (state) => state.products.items.find((p) => p.id === id);

export const selectRelatedProducts = (productId, category, limit = 4) => createSelector(
  selectAllProducts,
  (products) => category ? products.filter(p => p.id !== productId && p.category === category).slice(0, limit) : []
);

export const selectUniqueBrands = createSelector(
  selectAllProducts,
  (products) => [...new Set(products.map(p => p.brand).filter(Boolean))].sort()
);

export const {
  setAllProducts,
  setCurrentProduct,
  clearCurrentProduct,
  setBestSellerFilter,
  setOnSaleFilter,
  resetFilters,
  resetProducts,
} = productsSlice.actions;

export default productsSlice.reducer;
