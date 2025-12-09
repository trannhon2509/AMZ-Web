/**
 * Services Index
 * Export tất cả services
 */

// Base Firestore service
export { 
  createFirestoreService,
  productsService,
  postsService,
  homeSettingsService,
  brandsService,
  categoriesService,
  colorsService,
} from './firestore.service';

// Feature services (hooks)
export { useProducts } from './products.service';
export { usePosts } from './posts.service';
export { useSettings } from './settings.service';
