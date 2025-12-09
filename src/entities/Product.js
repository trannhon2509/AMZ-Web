import { BaseEntity } from './BaseEntity';
import { PRODUCT_STATUS, BESTSELLER_VALUES, PRODUCT_DEFAULTS } from '../constants';

export class Product extends BaseEntity {
  static FIELD_INDICES = {
    CODE: 0,
    PAGE: 1,
    BRAND: 2,
    NAME: 3,
    COLOR: 4,
    PRICE_FOR_SALE: 5,
    PRICE_DEFAULT: 6,
    SALE_PERCENT: 7,
    IS_BESTSELLER: 8,
    CONDITION: 9,
    IMAGES: 10,
    DESCRIPTION: 11,
    HIGHLIGHTS: 12,
    TABLE_INFO: 13,
    VIDEO_URL: 14,
    POST: 15,
  };

  static DELIMITERS = {
    FIELD: '|',
    IMAGE: ';;',
    COLOR: ',',
  };

  constructor(data = {}) {
    super(data);
    this.name = data.name || '';
    this.brand = data.brand || '';
    this.category = data.category || '';
    this.collection = data.collection || '';
    this.status = data.status || PRODUCT_STATUS.ACTIVE;
    this.colors = Array.isArray(data.colors) ? data.colors : [];
    this.condition = Array.isArray(data.condition) ? data.condition : [];
    this.images = Array.isArray(data.images) ? data.images : [];
    this.priceDefault = Number(data.priceDefault) || PRODUCT_DEFAULTS.PRICE;
    this.priceForSale = Number(data.priceForSale) || PRODUCT_DEFAULTS.PRICE;
    this.salePercent = Number(data.salePercent) || PRODUCT_DEFAULTS.SALE_PERCENT;
    this.isBestSeller = data.isBestSeller || BESTSELLER_VALUES.NO;
    this.description = data.description || '';
    this.highlights = data.highlights || '';
    this.tableInfo = data.tableInfo || '';
    this.videoUrl = data.videoUrl || '';
  }

  static fromPipeString(value, collectionCode, categoryMapper) {
    if (!value || typeof value !== 'string') return null;
    
    const parts = value.split(Product.DELIMITERS.FIELD);
    const { FIELD_INDICES: F, DELIMITERS: D } = Product;
    
    return new Product({
      name: parts[F.NAME] || '',
      brand: parts[F.BRAND] || '',
      category: categoryMapper(collectionCode),
      collection: collectionCode,
      status: PRODUCT_STATUS.ACTIVE,
      isBestSeller: parts[F.IS_BESTSELLER] || BESTSELLER_VALUES.NO,
      colors: parts[F.COLOR] ? parts[F.COLOR].split(D.COLOR) : [],
      condition: parts[F.CONDITION] ? [parts[F.CONDITION]] : [],
      priceDefault: Number(parts[F.PRICE_DEFAULT]) || PRODUCT_DEFAULTS.PRICE,
      priceForSale: Number(parts[F.PRICE_FOR_SALE]) || PRODUCT_DEFAULTS.PRICE,
      salePercent: Number(parts[F.SALE_PERCENT]) || PRODUCT_DEFAULTS.SALE_PERCENT,
      description: parts[F.DESCRIPTION] || '',
      highlights: parts[F.HIGHLIGHTS] || '',
      images: parts[F.IMAGES] ? parts[F.IMAGES].split(D.IMAGE).filter(Boolean) : [],
      tableInfo: parts[F.TABLE_INFO] || '',
      videoUrl: parts[F.VIDEO_URL] || '',
    });
  }

  toPipeString(code, page) {
    const { DELIMITERS: D } = Product;
    const fields = [
      code,
      page,
      this.brand || 'null',
      this.name || 'null',
      Array.isArray(this.colors) ? this.colors[0] : (this.colors || 'null'),
      this.priceForSale || 'null',
      this.priceDefault || 'null',
      this.salePercent || 'null',
      this.isBestSeller === BESTSELLER_VALUES.YES ? BESTSELLER_VALUES.YES : BESTSELLER_VALUES.NO,
      Array.isArray(this.condition) ? this.condition[0] : (this.condition || 'null'),
      Array.isArray(this.images) ? this.images.join(D.IMAGE) : 'null',
      this.description || 'null',
      this.highlights || 'null',
      this.tableInfo || 'null',
      this.videoUrl || 'null',
    ];
    return fields.join(D.FIELD);
  }

  get isBestSellerBoolean() {
    return this.isBestSeller === BESTSELLER_VALUES.YES;
  }

  get isOnSale() {
    return this.salePercent > PRODUCT_DEFAULTS.SALE_PERCENT;
  }

  get finalPrice() {
    if (this.salePercent && this.priceForSale) {
      return this.priceForSale * (1 - this.salePercent / 100);
    }
    return this.priceForSale || PRODUCT_DEFAULTS.PRICE;
  }

  get primaryColor() {
    return this.colors.length > 0 ? this.colors[0] : null;
  }

  get primaryImage() {
    return this.images.length > 0 ? this.images[0] : null;
  }

  validate() {
    const errors = [];
    if (!this.name) errors.push('Name is required');
    if (!this.brand) errors.push('Brand is required');
    if (this.priceForSale < 0) errors.push('Price must be positive');
    return { isValid: errors.length === 0, errors };
  }
}
