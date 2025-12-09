import { COLLECTION_TO_CATEGORY, CATEGORY_TO_COLLECTION } from '../constants';

const PRODUCT_FIELDS = [
  'id', 'collection', 'document', 'brand', 'name', 'color',
  'priceForSale', 'priceDefault', 'salePercent', 'isBestSeller',
  'condition', 'images', 'description', 'features', 'tableInfo',
  'youtubeUrl', 'post', 'category',
];

const CATEGORY_MAP = {
  '01-nhet-tai-cu': 'Tai nghe nhét tai cũ',
  '05-loa-karaoke': 'Loa karaoke cũ',
  '04-de-ban-cu': 'Loa để bàn cũ',
  '06-hang-newseal': 'Hàng newseal',
  '02-chup-tai-cu': 'Tai nghe chụp tai cũ',
  '03-di-dong-cu': 'Loa di động cũ',
};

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
    product.isBestSeller ? '1' : '0',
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
  priceForSale: Number(fields[3]) || 0,
  priceDefault: Number(fields[4]) || 0,
  salePercent: Number(fields[5]) || 0,
  isBestSeller: fields[6] === '1',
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

export const getAllTaiNgheNhetTai = (allProducts) => getProductsByCollection(allProducts, '01-nhet-tai-cu');
export const getAllTaiNgheChupTai = (allProducts) => getProductsByCollection(allProducts, '02-chup-tai-cu');
export const getAllLoaDiDong = (allProducts) => getProductsByCollection(allProducts, '03-di-dong-cu');
export const getAllLoaDeBan = (allProducts) => getProductsByCollection(allProducts, '04-de-ban-cu');
export const getAllLoaKaraoke = (allProducts) => getProductsByCollection(allProducts, '05-loa-karaoke');
export const getAllNewSealTaiNghe = (allProducts) => getProductsByCollection(allProducts, '06-hang-newseal');

export const parseRawProductData = (value) => {
  if (!value || typeof value !== 'string') return null;
  const [
    code, , brand, name, color, priceForSale, priceDefault,
    salePercent, isBestSeller, condition, images, description,
    features, tableInfo, videoUrl
  ] = value.split('|');

  const category = CATEGORY_MAP[code] || 'Loa di động cũ';

  return {
    name: name || '',
    status: 'active',
    isBestSeller: isBestSeller || '0',
    colors: color ? color.split(',') : [],
    condition: condition ? [condition] : [],
    priceDefault: Number(priceDefault) || 0,
    priceForSale: Number(priceForSale) || 0,
    salePercent: Number(salePercent) || 0,
    inventories: 0,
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
      if (id === 'id') return;
      const product = parseRawProductData(value);
      if (product) {
        product.id = `${item.id}-${id}`;
        products.push(product);
      }
    });
  });
  return products;
};