/**
 * Product Service - Quản lý sản phẩm
 * Hook sử dụng Firestore service và Redux
 */
import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Fuse from 'fuse.js';
import { productsService } from './firestore.service';
import {
  setAllProducts,
  setCurrentProduct,
  setSelectedProduct,
  setRelatedProducts,
  selectAllProducts,
  selectCurrentProduct,
  selectSelectedProduct,
} from '../store/slices/productsSlice';

// Fuse.js config cho fuzzy search
const FUSE_OPTIONS = {
  keys: ['name', 'brand', 'category'],
  threshold: 0.4,
  ignoreLocation: true,
};

/**
 * Hook quản lý sản phẩm
 */
export const useProducts = () => {
  const dispatch = useDispatch();
  const allProducts = useSelector(selectAllProducts);
  const currentProduct = useSelector(selectCurrentProduct);
  const selectedProduct = useSelector(selectSelectedProduct);

  // Fuse instance cho search
  const fuseInstance = useMemo(() => {
    return allProducts.length > 0 ? new Fuse(allProducts, FUSE_OPTIONS) : null;
  }, [allProducts]);

  /**
   * Lấy tất cả sản phẩm từ Firestore
   */
  const fetchAllProducts = useCallback(async () => {
    const products = await productsService.getAll();
    dispatch(setAllProducts(products));
    return products;
  }, [dispatch]);

  /**
   * Lấy sản phẩm theo ID
   */
  const getProductById = useCallback(async (id) => {
    // Tìm trong store trước
    const cached = allProducts.find(p => p.id === id);
    if (cached) {
      dispatch(setCurrentProduct(cached));
      return cached;
    }
    
    // Fetch từ Firestore
    const product = await productsService.getById(id);
    if (product) {
      dispatch(setCurrentProduct(product));
    }
    return product;
  }, [allProducts, dispatch]);

  /**
   * Tìm kiếm sản phẩm theo tên (fuzzy search)
   */
  const searchProducts = useCallback((query) => {
    if (!query || !fuseInstance) return [];
    return fuseInstance.search(query).map(result => result.item);
  }, [fuseInstance]);

  /**
   * Lọc sản phẩm theo category
   */
  const filterByCategory = useCallback((category) => {
    if (!category) return allProducts;
    const lowerCategory = category.toLowerCase();
    return allProducts.filter(p => 
      p.category?.toLowerCase().includes(lowerCategory)
    );
  }, [allProducts]);

  /**
   * Tính giá cuối cùng của sản phẩm
   */
  const getFinalPrice = useCallback((product) => {
    if (product.salePercent && product.priceForSale) {
      return product.priceForSale * (1 - product.salePercent / 100);
    }
    return product.priceForSale || 0;
  }, []);

  /**
   * Lọc và sắp xếp sản phẩm
   */
  const filterAndSort = useCallback((filters = {}, sortBy = '') => {
    let result = [...allProducts];

    // Lọc theo category
    if (filters.category) {
      const lowerCategory = filters.category.toLowerCase();
      result = result.filter(p => 
        p.category?.toLowerCase().includes(lowerCategory)
      );
    }

    // Lọc theo brands
    if (filters.brands?.length > 0) {
      result = result.filter(p =>
        filters.brands.some(b => b.toLowerCase() === p.brand?.toLowerCase())
      );
    }

    // Lọc theo price ranges
    if (filters.priceRanges?.length > 0) {
      result = result.filter(p => {
        const price = getFinalPrice(p);
        return filters.priceRanges.some(([min, max]) => 
          price >= min && price <= max
        );
      });
    }

    // Sắp xếp
    switch (sortBy) {
      case 'asc':
        result.sort((a, b) => getFinalPrice(a) - getFinalPrice(b));
        break;
      case 'desc':
        result.sort((a, b) => getFinalPrice(b) - getFinalPrice(a));
        break;
      case 'hotdeal':
        result.sort((a, b) => (b.salePercent || 0) - (a.salePercent || 0));
        break;
      case 'bestseller':
        result.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
        break;
      default:
        result.sort((a, b) => a.name?.localeCompare(b.name, 'vi') || 0);
    }

    return result;
  }, [allProducts, getFinalPrice]);

  /**
   * Lấy sản phẩm liên quan
   */
  const getRelatedProducts = useCallback((product, count = 4) => {
    if (!product?.category) return [];
    
    const category = product.category.toLowerCase();
    const related = allProducts.filter(p =>
      p.id !== product.id && p.category?.toLowerCase() === category
    );

    // Shuffle và lấy số lượng cần thiết
    const shuffled = [...related].sort(() => Math.random() - 0.5);
    const result = shuffled.slice(0, count);
    
    dispatch(setRelatedProducts(result));
    return result;
  }, [allProducts, dispatch]);

  /**
   * Chọn sản phẩm để edit (admin)
   */
  const selectProductForEdit = useCallback((product) => {
    dispatch(setSelectedProduct(product));
  }, [dispatch]);

  // CRUD operations
  const addProduct = useCallback(async (data) => {
    return await productsService.add(data);
  }, []);

  const updateProduct = useCallback(async (id, data) => {
    await productsService.update(id, data);
  }, []);

  const deleteProduct = useCallback(async (id) => {
    await productsService.delete(id);
  }, []);

  return {
    // State
    allProducts,
    currentProduct,
    selectedProduct,
    
    // Fetching
    fetchAllProducts,
    getProductById,
    
    // Search & Filter
    searchProducts,
    filterByCategory,
    filterAndSort,
    getRelatedProducts,
    getRelatedProductsByCategory: getRelatedProducts, // Alias for backward compatibility
    
    // Utils
    getFinalPrice,
    selectProductForEdit,
    
    // CRUD
    addProduct,
    updateProduct,
    deleteProduct,
  };
};

// Alias for backward compatibility
export const useProductService = useProducts;

export default useProducts;
