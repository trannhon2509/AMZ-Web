/**
 * Constants - Tất cả các hằng số dùng trong ứng dụng
 */

// === Product Categories ===
export const PRODUCT_CATEGORIES = {
  NHET_TAI: 'nhet-tai-cu',
  CHUP_TAI: 'chup-tai-cu',
  DI_DONG: 'di-dong-cu',
  DE_BAN: 'de-ban-cu',
  KARAOKE: 'loa-karaoke',
  NEWSEAL: 'hang-newseal',
};

// Mapping giữa collection code và category display name
export const COLLECTION_TO_CATEGORY = {
  '01-nhet-tai-cu': 'Tai nghe nhét tai cũ',
  '02-chup-tai-cu': 'Tai nghe chụp tai cũ',
  '03-di-dong-cu': 'Loa di động cũ',
  '04-de-ban-cu': 'Loa để bàn cũ',
  '05-loa-karaoke': 'Loa karaoke cũ',
  '06-hang-newseal': 'Hàng newseal',
};

export const CATEGORY_TO_COLLECTION = {
  'Tai nghe nhét tai cũ': '01-nhet-tai-cu',
  'Tai nghe chụp tai cũ': '02-chup-tai-cu',
  'Loa di động cũ': '03-di-dong-cu',
  'Loa để bàn cũ': '04-de-ban-cu',
  'Loa karaoke cũ': '05-loa-karaoke',
  'Hàng newseal': '06-hang-newseal',
};

// === Price Ranges ===
export const PRICE_RANGES = [
  { label: 'Dưới 500.000đ', min: 0, max: 500000 },
  { label: '500.000đ - 1.000.000đ', min: 500000, max: 1000000 },
  { label: '1.000.000đ - 2.000.000đ', min: 1000000, max: 2000000 },
  { label: '2.000.000đ - 5.000.000đ', min: 2000000, max: 5000000 },
  { label: 'Trên 5.000.000đ', min: 5000000, max: Infinity },
];

// === Sort Options ===
export const SORT_OPTIONS = [
  { value: '', label: 'Mặc định' },
  { value: 'asc', label: 'Giá tăng dần' },
  { value: 'desc', label: 'Giá giảm dần' },
  { value: 'bestseller', label: 'Bán chạy nhất' },
  { value: 'hotdeal', label: 'Giảm giá nhiều nhất' },
];

// === Color Map ===
export const COLOR_MAP = {
  'đen': '#000000',
  'black': '#000000',
  'trắng': '#FFFFFF',
  'white': '#FFFFFF',
  'xám': '#808080',
  'gray': '#808080',
  'grey': '#808080',
  'đỏ': '#FF0000',
  'red': '#FF0000',
  'xanh dương': '#0000FF',
  'xanh da trời': '#87CEEB',
  'blue': '#0000FF',
  'xanh lá': '#008000',
  'xanh lá cây': '#008000',
  'green': '#008000',
  'vàng': '#FFD700',
  'yellow': '#FFD700',
  'cam': '#FFA500',
  'orange': '#FFA500',
  'hồng': '#FFC0CB',
  'pink': '#FFC0CB',
  'tím': '#800080',
  'purple': '#800080',
  'nâu': '#8B4513',
  'brown': '#8B4513',
  'bạc': '#C0C0C0',
  'silver': '#C0C0C0',
  'gold': '#FFD700',
  'vàng đồng': '#FFD700',
  'navy': '#000080',
  'xanh navy': '#000080',
  'beige': '#F5F5DC',
  'kem': '#FFFDD0',
  'burgundy': '#800020',
  'đỏ đô': '#800020',
  'midnight blue': '#191970',
  'xanh đen': '#191970',
  'olive': '#808000',
  'xanh ô liu': '#808000',
  'coral': '#FF7F50',
  'san hô': '#FF7F50',
  'cyan': '#00FFFF',
  'xanh ngọc': '#00FFFF',
  'magenta': '#FF00FF',
  'hồng đậm': '#FF00FF',
  'maroon': '#800000',
  'đỏ sẫm': '#800000',
  'teal': '#008080',
  'xanh cổ vịt': '#008080',
  'lavender': '#E6E6FA',
  'tím nhạt': '#E6E6FA',
  'rose gold': '#B76E79',
  'vàng hồng': '#B76E79',
  'charcoal': '#36454F',
  'xám đậm': '#36454F',
  'ivory': '#FFFFF0',
  'ngà': '#FFFFF0',
  'champagne': '#F7E7CE',
  'xanh mint': '#98FF98',
  'mint': '#98FF98',
  'peach': '#FFE5B4',
  'đào': '#FFE5B4',
  'turquoise': '#40E0D0',
  'xanh ngọc bích': '#40E0D0',
};

// === Menu Categories ===
export const MENU_CATEGORIES = [
  { key: 'Tai nghe nhét tai cũ', label: 'Tai nghe nhét tai', icon: 'Headphones' },
  { key: 'Tai nghe chụp tai cũ', label: 'Tai nghe chụp tai', icon: 'Headset' },
  { key: 'Loa di động cũ', label: 'Loa di động', icon: 'Speaker' },
  { key: 'Loa để bàn cũ', label: 'Loa để bàn', icon: 'Speaker' },
  { key: 'Loa karaoke cũ', label: 'Loa karaoke', icon: 'Mic' },
  { key: 'Hàng newseal', label: 'Hàng newseal', icon: 'Package' },
];

// === Cache Config ===
export const CACHE_DURATION = 30 * 1000; // 30 seconds
export const DEFAULT_PAGE_SIZE = 12;

// === API/Firebase Collections ===
export const COLLECTIONS = {
  PRODUCTS: 'productStore',
  POSTS: 'postService',
  HOME_SETTINGS: 'homeSettingService',
  BRANDS: 'brands',
  CATEGORIES: 'categories',
  COLORS: 'colors',
};
