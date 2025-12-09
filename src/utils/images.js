/**
 * Images Helper - Dynamic import tất cả ảnh từ assets
 */

const imageModules = import.meta.glob('../assets/*.{png,jpg,jpeg,gif,svg}', { eager: true });

const images = Object.fromEntries(
  Object.entries(imageModules).map(([path, module]) => {
    const filename = path.split('/').pop();
    return [filename, module.default];
  })
);

export default images;
