/**
 * ProductCard Component - Card hiển thị sản phẩm
 */
import { useMemo, memo } from 'react';
import { Card, Tag, Grid } from 'antd';
import { useNavigate } from 'react-router-dom';
import { COLOR_MAP } from '../../constants';
import { formatCurrency } from '../../utils';
import { PHONE_NUMBER } from '../../constants/phoneNumber';
import routePath from '../../constants/routePath';
import BestSellerIcon from '../../assets/ic-bestseller.png';

// Parse images string to array
const parseImages = (images) => {
  if (!images) return [];
  if (Array.isArray(images)) return images;
  return images.split(';;').filter(Boolean);
};

// Get color hex value
const getColorHex = (colorName) => {
  if (!colorName) return '#ccc';
  const normalized = colorName.toLowerCase().trim();
  return COLOR_MAP[normalized] || '#ccc';
};

function ProductCard({ product }) {
  const navigate = useNavigate();
  const screens = Grid.useBreakpoint();
  const isSmall = !screens.sm;

  // Memoize parsed data
  const { images, colors, displayPrice, originalPrice } = useMemo(() => {
    const imgs = parseImages(product.images);
    const clrs = Array.isArray(product.colors) ? product.colors : [product.colors].filter(Boolean);
    const priceForSale = Number(product.priceForSale) || 0;
    const priceDefault = Number(product.priceDefault) || 0;
    
    return {
      images: imgs,
      colors: clrs,
      displayPrice: formatCurrency(priceForSale),
      originalPrice: priceDefault > priceForSale ? formatCurrency(priceDefault) : null,
    };
  }, [product]);

  const handleCardClick = () => {
    const params = new URLSearchParams();
    params.set('id', product.id || product.sku || '');
    params.set('name', product.name || '');
    params.set('condition', Array.isArray(product.condition) ? product.condition[0] : (product.condition || ''));
    params.set('color', Array.isArray(product.colors) ? product.colors[0] : (product.color || ''));
    
    navigate({
      pathname: routePath.productDetail,
      search: params.toString(),
    });
  };

  const handleContactClick = (e) => {
    e.stopPropagation();
    window.open(`https://zalo.me/${PHONE_NUMBER.GENERAL}`, '_blank');
  };

  const isBestSeller = product.isBestSeller === '1' || product.isBestSeller === true;
  const salePercent = Number(product.salePercent) || 0;
  const imageHeight = isSmall ? 200 : 350;

  return (
    <Card
      hoverable
      onClick={handleCardClick}
      className="w-full mb-4 !rounded-2xl flex flex-col flex-1 h-full overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl"
      styles={{
        body: {
          padding: isSmall ? 4 : 10,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
        },
      }}
      cover={
        <div className="relative w-full" style={{ height: imageHeight }}>
          {/* Tags overlay */}
          <div className="absolute top-0 left-0 right-0 z-10 flex justify-between p-3">
            {salePercent > 0 && (
              <Tag
                color="#FFE8D3"
                className="font-bold !rounded-lg"
                style={{
                  padding: isSmall ? '2px 4px' : '4px 10px',
                  color: '#D65312',
                  fontSize: isSmall ? 10 : 14,
                }}
              >
                Giảm {salePercent}%
              </Tag>
            )}
            <Tag
              color="#ffffff"
              className="font-medium !rounded-lg border"
              style={{
                color: '#D65312',
                padding: isSmall ? '2px 4px' : '4px 10px',
                borderColor: '#FF9231',
                fontSize: isSmall ? 10 : 14,
                marginLeft: 'auto',
              }}
            >
              {product.condition}
            </Tag>
          </div>

          {/* Product Image */}
          {images.length > 0 ? (
            <img
              alt={product.name}
              src={images[0]}
              className="w-full h-full object-cover rounded-lg"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500 bg-gray-100 rounded-lg">
              Ảnh chưa được cập nhật
            </div>
          )}

          {/* Best Seller Badge */}
          {isBestSeller && (
            <img
              src={BestSellerIcon}
              alt="Best Seller"
              className="absolute bottom-[-50px] right-2 w-[120px] h-[120px] z-20 object-contain"
            />
          )}
        </div>
      }
    >
      <div className="flex flex-col justify-end h-full">
        <div className="flex justify-between gap-1">
          {/* Product Info */}
          <div className="flex-1">
            <div className="be-vietnam-pro-medium text-sm sm:text-base mb-1 flex items-center gap-1">
              {isBestSeller && <span>🔥</span>}
              {product.name}
            </div>
            
            <div className="font-bold text-base sm:text-xl text-[#D65312] leading-none">
              {displayPrice}
              {originalPrice && (
                <span className="be-vietnam-pro-light text-xs sm:text-sm text-[#aaa] ml-2 line-through">
                  {originalPrice}
                </span>
              )}
            </div>
            
            <button
              className="text-[#888] text-sm mt-1 cursor-pointer hover:underline text-left"
              onClick={handleContactClick}
            >
              Giá tham khảo. Chi tiết xin liên hệ zalo
            </button>
          </div>

          {/* Color Dots */}
          <ColorDots colors={colors} />
        </div>
      </div>
    </Card>
  );
}

// Separate ColorDots component for better organization
const ColorDots = memo(function ColorDots({ colors }) {
  if (!colors.length) return null;
  
  const visibleColors = colors.slice(0, 3);
  const remainingCount = colors.length - 3;

  return (
    <div className="flex flex-col gap-1 items-center relative group">
      <div className="flex flex-col gap-1 items-center">
        {visibleColors.map((color) => (
          <span
            key={color}
            title={color}
            className="inline-block w-4 h-4 rounded-full border border-gray-300"
            style={{ background: getColorHex(color) }}
          />
        ))}
        
        {remainingCount > 0 && (
          <span className="text-xs text-gray-500">+{remainingCount}</span>
        )}
      </div>

      {/* Hover popup showing all colors */}
      {remainingCount > 0 && (
        <div className="absolute bottom-full right-0 mb-2 bg-white rounded-lg shadow-xl p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col gap-1 items-center border border-gray-200 min-w-[60px] z-50">
          {colors.map((color) => (
            <span
              key={color}
              title={color}
              className="inline-block w-4 h-4 rounded-full border border-gray-300"
              style={{ background: getColorHex(color) }}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export default memo(ProductCard);
