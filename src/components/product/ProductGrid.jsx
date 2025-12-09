/**
 * ProductGrid Component - Grid hiển thị danh sách sản phẩm
 */
import { useState, useMemo, memo } from 'react';
import { Row, Col, Button, Grid } from 'antd';
import ProductCard from './ProductCard';
import routePath from '../../constants/routePath';

const { useBreakpoint } = Grid;

// Default config
const DEFAULT_VISIBLE_COUNT = 8;
const PRODUCT_PAGE_VISIBLE_COUNT = 9;
const INCREMENT = 18;

// Banner Column Component
const BannerCol = memo(function BannerCol({ image }) {
  return (
    <Col xs={24} sm={24} md={24} lg={16}>
      <div className="transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl rounded-xl overflow-hidden">
        <img
          src={image}
          alt="Banner"
          className="w-full object-cover rounded-xl"
          loading="lazy"
        />
      </div>
    </Col>
  );
});

function ProductGrid({ 
  products = [], 
  banners = [], 
  title, 
  buttons = [], 
  activeCategory 
}) {
  const screens = useBreakpoint();
  const isProductPage = window.location.pathname.includes(routePath.product);
  const isNewSealPage = window.location.pathname.includes(routePath.newSeal);
  
  const initialCount = isProductPage || isNewSealPage 
    ? PRODUCT_PAGE_VISIBLE_COUNT 
    : DEFAULT_VISIBLE_COUNT;
    
  const [visibleCount, setVisibleCount] = useState(initialCount);

  // Build grid items with banners interspersed
  const gridItems = useMemo(() => {
    const visibleProducts = products.slice(0, visibleCount);
    const items = [];
    let productIndex = 0;

    for (let i = 0; i < visibleProducts.length + banners.length; i++) {
      const banner = banners.find(b => b.index === i);
      
      if (banner && screens.lg) {
        items.push(
          <BannerCol key={`banner-${i}`} image={banner.image} />
        );
      } else if (productIndex < visibleProducts.length) {
        const product = visibleProducts[productIndex];
        items.push(
          <Col 
            key={product.id} 
            xs={12} 
            sm={12} 
            md={12} 
            lg={8} 
            className="flex"
          >
            <ProductCard product={product} />
          </Col>
        );
        productIndex++;
      }
    }

    return items;
  }, [products, visibleCount, banners, screens.lg]);

  const handleLoadMore = () => {
    setVisibleCount(prev => Math.min(prev + INCREMENT, products.length));
  };

  const hasMore = visibleCount < products.length;
  const showHeader = title || buttons.length > 0;

  // Responsive padding classes
  const containerClass = screens.lg 
    ? 'p-5 bg-white rounded-lg shadow-md'
    : 'p-0 rounded-lg shadow-md';

  return (
    <div className={containerClass}>
      {/* Header with title and buttons */}
      {showHeader && (
        <div className="flex justify-between items-center mb-4">
          {title && screens.lg && (
            <h2 className="text-2xl font-bold mb-0">{title}</h2>
          )}
          
          {buttons.length > 0 && (
            <div className="flex gap-2 ml-auto">
              {buttons.map((btn, index) => (
                <Button
                  key={index}
                  type="default"
                  size={btn.size || 'large'}
                  className={`!font-semibold ${
                    activeCategory === btn.category
                      ? '!bg-[#D65312] !text-white'
                      : '!bg-white !text-[#D65312] border-[#D65312]'
                  }`}
                  onClick={btn.onClick}
                >
                  {btn.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Product Grid */}
      <Row 
        gutter={[16, 16]} 
        className="flex flex-wrap rounded-lg bg-gray-50"
      >
        {gridItems}

        {/* Load More Button */}
        {hasMore && (
          <Col span={24} className="flex justify-center mt-4 py-4">
            <Button
              type="default"
              size="large"
              className="!font-semibold !border !border-gray-400 hover:!text-orange-500"
              onClick={handleLoadMore}
            >
              Xem thêm
            </Button>
          </Col>
        )}
      </Row>
    </div>
  );
}

export default memo(ProductGrid);
