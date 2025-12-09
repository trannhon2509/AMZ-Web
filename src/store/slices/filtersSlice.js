/**
 * Filters Slice - Quản lý bộ lọc sản phẩm
 * Gộp từ: filterProductSlice, newSealSlice, counter.typeRangePrice
 */
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Danh mục đang lọc
  category: null,
  
  // Thương hiệu được chọn để lọc
  brands: [],
  
  // Khoảng giá được chọn để lọc
  priceRanges: [],
  
  // Loại khoảng giá (từ counter slice)
  priceRangeType: null,
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    // Set category
    setCategory: (state, action) => {
      state.category = action.payload;
    },
    
    // Set danh sách brands được chọn
    setBrands: (state, action) => {
      state.brands = action.payload;
    },
    
    // Thêm brand vào filter
    addBrand: (state, action) => {
      if (!state.brands.includes(action.payload)) {
        state.brands.push(action.payload);
      }
    },
    
    // Xóa brand khỏi filter
    removeBrand: (state, action) => {
      state.brands = state.brands.filter(brand => brand !== action.payload);
    },
    
    // Set danh sách price ranges
    setPriceRanges: (state, action) => {
      state.priceRanges = action.payload;
    },
    
    // Thêm price range vào filter
    addPriceRange: (state, action) => {
      const exists = state.priceRanges.some(
        range => range.min === action.payload.min && range.max === action.payload.max
      );
      if (!exists) {
        state.priceRanges.push(action.payload);
      }
    },
    
    // Xóa price range khỏi filter
    removePriceRange: (state, action) => {
      state.priceRanges = state.priceRanges.filter(
        range => range.min !== action.payload.min || range.max !== action.payload.max
      );
    },
    
    // Set loại price range
    setPriceRangeType: (state, action) => {
      state.priceRangeType = action.payload;
    },
    
    // Reset tất cả filter (giữ category)
    resetFilters: (state) => {
      state.brands = [];
      state.priceRanges = [];
      state.priceRangeType = null;
    },
    
    // Reset toàn bộ state
    clearAllFilters: () => initialState,
  },
});

// Selectors
export const selectCategory = (state) => state.filters.category;
export const selectBrands = (state) => state.filters.brands;
export const selectPriceRanges = (state) => state.filters.priceRanges;
export const selectPriceRangeType = (state) => state.filters.priceRangeType;
export const selectHasActiveFilters = (state) => 
  state.filters.brands.length > 0 || state.filters.priceRanges.length > 0;

export const {
  setCategory,
  setBrands,
  addBrand,
  removeBrand,
  setPriceRanges,
  addPriceRange,
  removePriceRange,
  setPriceRangeType,
  resetFilters,
  clearAllFilters,
} = filtersSlice.actions;

// Alias for backward compatibility
export const resetFilter = resetFilters;

export default filtersSlice.reducer;
