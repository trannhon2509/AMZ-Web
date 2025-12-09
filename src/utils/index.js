/**
 * Utils Index - Export tất cả utils
 */

// Product utilities
export {
  parseProductFromArray,
  getCollectionByCategory,
  getCategoryByCollection,
  productToPipeString,
  pipeStringToProduct,
  transformGoogleDriveUrls,
  calculateFinalPrice,
  isProductOnSale,
  getPrimaryColor,
} from './product.utils';

// Format utilities
export {
  formatPhoneNumber,
  formatCurrency,
  formatPercent,
  formatDate,
  truncateText,
  slugify,
} from './format.utils';

// Table Info utilities
export {
  tableInfoToString,
  stringToTableInfo,
} from './tableInfo.utils';
