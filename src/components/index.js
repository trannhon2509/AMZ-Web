/**
 * Components Index
 * Central export for all components
 */

// Common components
export { Breadcrumb, Loading, ScrollToTop } from './common';

// Product components
export { ProductCard, ProductGrid } from './product';

// Layout components (features folder - sẽ được migrate dần)
export { default as Header } from './features/Header';
export { default as Footer } from './features/Footer';
export { default as Sidebar } from './features/Sidebar';
export { default as SidebarAdmin } from './features/SidebarAdmin';
export { default as SidebarProduct } from './features/SideBarProduct';
export { default as FloatButtonPage } from './features/FloatButtonPage';

// UI components
export { default as Table } from './ui/table';
