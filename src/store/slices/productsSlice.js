import { createSlice, createSelector } from '@reduxjs/toolkit';

const CATEGORY_GROUPS = {
  'Tai nghe': ['Tai nghe nhét tai cũ', 'Tai nghe chụp tai cũ'],
  'Loa': ['Loa di động cũ', 'Loa dể bàn cũ', 'Loa karaoke cũ'],
};

export const PRODUCT_CATEGORIES = {
  NHET_TAI: 'nhet-tai-cu',
  CHUP_TAI: 'chup-tai-cu',
  DI_DONG: 'di-dong-cu',
  DE_BAN: 'de-ban-cu',
  KARAOKE: 'loa-karaoke',
  NEWSEAL: 'hang-newseal',
};

const initialState = {
  categories: {
    [PRODUCT_CATEGORIES.NHET_TAI]: [],
    [PRODUCT_CATEGORIES.CHUP_TAI]: [],
    [PRODUCT_CATEGORIES.DI_DONG]: [],
    [PRODUCT_CATEGORIES.DE_BAN]: [],
    [PRODUCT_CATEGORIES.KARAOKE]: [],
    [PRODUCT_CATEGORIES.NEWSEAL]: [],
  },
  allProducts: [],
  currentProduct: null,
  selectedProduct: null,
  relatedProducts: [],
  bestSellerFilter: '',
  onSaleFilter: '',
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setAllProducts: (state, action) => {
      state.allProducts = action.payload;
    },
    setCategoryProducts: (state, action) => {
      const { category, products } = action.payload;
      if (state.categories[category] !== undefined) {
        state.categories[category] = products;
      }
    },
    addProductToCategory: (state, action) => {
      const { category, product } = action.payload;
      if (state.categories[category] !== undefined) {
        state.categories[category].push(product);
      }
    },
    setCurrentProduct: (state, action) => {
      state.currentProduct = action.payload;
    },
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    },
    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload;
    },
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
    setRelatedProducts: (state, action) => {
      state.relatedProducts = action.payload;
    },
    clearRelatedProducts: (state) => {
      state.relatedProducts = [];
    },
    clearAllCategories: (state) => {
      Object.keys(state.categories).forEach(key => {
        state.categories[key] = [];
      });
    },
    setBestSellerFilter: (state, action) => {
      state.bestSellerFilter = state.bestSellerFilter === action.payload ? '' : action.payload;
    },
    setOnSaleFilter: (state, action) => {
      state.onSaleFilter = state.onSaleFilter === action.payload ? '' : action.payload;
    },
    resetFilters: (state) => {
      state.bestSellerFilter = '';
      state.onSaleFilter = '';
    },
    resetProducts: () => initialState,
  },
});

const selectProductsState = (state) => state.products;

export const selectAllProducts = createSelector(
  selectProductsState,
  (products) => {
    const all = products.allProducts;
    return Array.isArray(all) ? all : Object.values(all).flat();
  }
);

const getProductGroup = (category) => {
  for (const [group, categories] of Object.entries(CATEGORY_GROUPS)) {
    if (categories.includes(category)) return group;
  }
  return '';
};

export const selectBestSellers = createSelector(
  selectAllProducts,
  (products) => products.filter((p) => p.isBestSeller === '1')
);

export const selectOnSaleProducts = createSelector(
  selectAllProducts,
  (products) => products.filter((p) => parseFloat(p.salePercent) > 0)
);

export const selectBestSellerFilter = (state) => state.products.bestSellerFilter;
export const selectOnSaleFilter = (state) => state.products.onSaleFilter;

export const selectFilteredBestSellers = createSelector(
  [selectBestSellers, selectBestSellerFilter],
  (products, filter) => {
    if (!filter) return products;
    return products.filter((p) => getProductGroup(p.category) === filter);
  }
);

export const selectFilteredOnSale = createSelector(
  [selectOnSaleProducts, selectOnSaleFilter],
  (products, filter) => {
    if (!filter) return products;
    return products.filter((p) => getProductGroup(p.category) === filter);
  }
);

export const selectCategoryProducts = (category) => (state) => 
  state.products.categories[category] || [];
export const selectCurrentProduct = (state) => state.products.currentProduct;
export const selectSelectedProduct = (state) => state.products.selectedProduct;
export const selectRelatedProducts = (state) => state.products.relatedProducts;

export const selectAllCategoryProducts = createSelector(
  selectProductsState,
  (products) => Object.values(products.categories).flat()
);

export const {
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
  setBestSellerFilter,
  setOnSaleFilter,
  resetFilters,
  resetProducts,
} = productsSlice.actions;

export default productsSlice.reducer;
