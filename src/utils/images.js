/**
 * Images Helper - Dynamic import tất cả ảnh từ assets
 */

// Import tất cả ảnh từ thư mục assets
const imageModules = import.meta.glob('../assets/*.{png,jpg,jpeg,gif,svg}', { eager: true });

// Convert path sang tên file và lấy URL
const images = Object.fromEntries(
  Object.entries(imageModules).map(([path, module]) => {
    const filename = path.split('/').pop();
    return [filename, module.default];
  })
);

export default images;
