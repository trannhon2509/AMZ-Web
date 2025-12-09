import { 
  COLLECTION_TO_CATEGORY, 
  CATEGORY_TO_COLLECTION,
  PRODUCT_FIELDS,
  FIREBASE_COLLECTIONS,
  CATEGORY_DISPLAY_NAMES,
  FILTER_VALUES,
  BESTSELLER_VALUES,
  PRODUCT_STATUS,
  PRODUCT_DEFAULTS,
} from '../constants';

export { PRODUCT_FIELDS } from '../constants';

export const parseProductFromArray = (data) => {
  const product = {};
  PRODUCT_FIELDS.forEach((key, index) => {
    product[key] = data[index] !== undefined ? data[index] : '';
  });
  product.category = COLLECTION_TO_CATEGORY[product.collection] || '';
  return product;
};

export const getCollectionByCategory = (category) => CATEGORY_TO_COLLECTION[category] || 'test';

export const getCategoryByCollection = (collection) => COLLECTION_TO_CATEGORY[collection] || '';

export const productToPipeString = (product, code, page) => {
  const fields = [
    code,
    page,
    product.brand || 'null',
    product.name || 'null',
    Array.isArray(product.colors) ? product.colors[0] : (product.colors || 'null'),
    product.priceForSale || 'null',
    product.priceDefault || 'null',
    product.salePercent || 'null',
    product.isBestSeller ? BESTSELLER_VALUES.YES : BESTSELLER_VALUES.NO,
    Array.isArray(product.condition) ? product.condition[0] : (product.condition || 'null'),
    Array.isArray(product.images) ? transformGoogleDriveUrls(product.images).join(';;') : 'null',
    product.description || 'null',
    product.highlights || 'null',
    product.tableInfo || 'null',
    product.videoUrl || 'null',
    product.post || 'null',
  ];
  return fields.join('|');
};

export const pipeStringToProduct = (fields, code) => ({
  brand: fields[0] || '',
  name: fields[1] || '',
  colors: fields[2] ? [fields[2]] : [],
  priceForSale: Number(fields[3]) || PRODUCT_DEFAULTS.PRICE,
  priceDefault: Number(fields[4]) || PRODUCT_DEFAULTS.PRICE,
  salePercent: Number(fields[5]) || PRODUCT_DEFAULTS.SALE_PERCENT,
  isBestSeller: fields[6] === BESTSELLER_VALUES.YES,
  condition: fields[7] ? [fields[7]] : [],
  images: fields[8] ? fields[8].split(';;') : [],
  description: fields[9] || '',
  highlights: fields[10] || '',
  tableInfo: fields[11] || '',
  videoUrl: fields[12] || '',
  post: fields[13] || '',
  category: getCategoryByCollection(code),
});

export const transformGoogleDriveUrls = (urlOrArray) => {
  const extractId = (url) => {
    if (!url || typeof url !== 'string' || !url.includes('drive.google.com')) return url;
    const match = url.match(/(?:\/d\/|id=|\/file\/d\/|open\?id=)([a-zA-Z0-9_-]{10,})/);
    return match ? `https://lh3.googleusercontent.com/d/${match[1]}` : url;
  };
  return Array.isArray(urlOrArray) ? urlOrArray.map(extractId) : extractId(urlOrArray);
};

export const calculateFinalPrice = (product) => {
  if (!product) return 0;
  if (product.salePercent && product.priceForSale) {
    return product.priceForSale * (1 - product.salePercent / 100);
  }
  return product.priceForSale || 0;
};

export const isProductOnSale = (product) => product?.salePercent > 0;

export const getPrimaryColor = (product) => {
  if (Array.isArray(product?.colors) && product.colors.length > 0) return product.colors[0];
  return product?.color || null;
};

export const pipeStringToProductObject = pipeStringToProduct;

export const getGoogleDriveThumbnail = (url) => {
  if (!url || typeof url !== 'string' || !url.includes('drive.google.com')) return url;
  const match = url.match(/(?:\/d\/|id=|\/file\/d\/|open\?id=)([a-zA-Z0-9_-]{10,})/);
  return match ? `https://lh3.googleusercontent.com/d/${match[1]}` : url;
};

export const handleProduct = (rawData) => {
  if (!rawData) return null;
  if (Array.isArray(rawData)) return parseProductFromArray(rawData);
  return rawData;
};

export const getProductsByCollection = (allProducts, collection) => {
  if (!allProducts || !collection) return [];
  return allProducts.filter(p => p.collection === collection);
};

export const getAllTaiNgheNhetTai = (allProducts) => getProductsByCollection(allProducts, FIREBASE_COLLECTIONS.NHET_TAI);
export const getAllTaiNgheChupTai = (allProducts) => getProductsByCollection(allProducts, FIREBASE_COLLECTIONS.CHUP_TAI);
export const getAllLoaDiDong = (allProducts) => getProductsByCollection(allProducts, FIREBASE_COLLECTIONS.DI_DONG);
export const getAllLoaDeBan = (allProducts) => getProductsByCollection(allProducts, FIREBASE_COLLECTIONS.DE_BAN);
export const getAllLoaKaraoke = (allProducts) => getProductsByCollection(allProducts, FIREBASE_COLLECTIONS.KARAOKE);
export const getAllNewSealTaiNghe = (allProducts) => getProductsByCollection(allProducts, FIREBASE_COLLECTIONS.NEWSEAL);

export const parseRawProductData = (value) => {
  if (!value || typeof value !== 'string') return null;
  const [
    code, , brand, name, color, priceForSale, priceDefault,
    salePercent, isBestSeller, condition, images, description,
    features, tableInfo, videoUrl
  ] = value.split('|');

  const category = COLLECTION_TO_CATEGORY[code] || CATEGORY_DISPLAY_NAMES.DI_DONG;

  return {
    name: name || '',
    status: PRODUCT_STATUS.ACTIVE,
    isBestSeller: isBestSeller || BESTSELLER_VALUES.NO,
    colors: color ? color.split(',') : [],
    condition: condition ? [condition] : [],
    priceDefault: Number(priceDefault) || PRODUCT_DEFAULTS.PRICE,
    priceForSale: Number(priceForSale) || PRODUCT_DEFAULTS.PRICE,
    salePercent: Number(salePercent) || PRODUCT_DEFAULTS.SALE_PERCENT,
    inventories: PRODUCT_DEFAULTS.INVENTORY,
    brand: brand || '',
    category,
    tags: '',
    description: description || '',
    highlights: features || '',
    images: images ? images.split(';;').filter(Boolean) : [],
    tableInfo: tableInfo || '',
    sku: `${brand?.replace(/\s/g, '-') || ''}-${name?.replace(/\s/g, '-') || ''}-${color?.replace(/\s/g, '-') || ''}`,
    product_type: category,
    videoUrl: videoUrl || '',
  };
};

export const parseAllRawProducts = (rawItems) => {
  const products = [];
  rawItems.forEach(item => {
    Object.entries(item).forEach(([id, value]) => {
      if (id === FILTER_VALUES.RESERVED_ID) return;
      const product = parseRawProductData(value);
      if (product) {
        product.id = `${item.id}-${id}`;
        products.push(product);
      }
    });
  });
  return products;
};