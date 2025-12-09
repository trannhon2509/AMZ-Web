import React, { useState, useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Row, Col, Grid, Skeleton, Empty } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import routePath from '../../constants/routePath'
import { Breadcrumb as Breadcum } from '../../components/common'
import { setCategory, resetFilter } from '../../store/slices/filtersSlice'
import { ProductCard } from '../../components/product'
import { stringToTableInfo as parseStringToTableInfo } from '../../utils/tableInfo.utils'
import { doc, getDoc } from 'firebase/firestore';
import { db } from "@/lib/firebase";
import { formatVNPhoneNumber } from '../../utils/format.utils'
import { PHONE_NUMBER } from '../../constants/phoneNumber'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'

const getRelatedProducts = (targetProduct, allProducts, limit = 4) => {
  if (!targetProduct || !targetProduct.collection || !targetProduct.priceForSale) return [];

  const targetPrice = Number(targetProduct.priceForSale);

  return allProducts
    .filter(product =>
      product.id !== targetProduct.id &&
      product.collection === targetProduct.collection
    )
    .sort((a, b) => {
      const priceA = Number(a.priceForSale);
      const priceB = Number(b.priceForSale);
      return Math.abs(priceA - targetPrice) - Math.abs(priceB - targetPrice);
    })
    .slice(0, limit);
};

function ProductDetail() {
  const { search } = useLocation(); // get the query string like ?id=123&collection=abc
  const queryParams = new URLSearchParams(search);
  const id = queryParams.get("id");
  const [product, setProduct] = useState({});
  const [selectedImage, setSelectedImage] = useState(0)
  const [isProduct, setIsProduct] = useState(true)
  const [currentPost, setCurrentPost] = useState("")
  // const [youtubeVideoId, setYoutubeVideoId] = useState("")
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { md } = Grid.useBreakpoint()
  const isSmall = !md
  const allProductsState = useSelector((state) => state.products.allProducts);
  const allProductsArray = Object.values(allProductsState).flat();
  const [youtubeTitle, setYoutubeTitle] = useState('')
  const relatedProducts = getRelatedProducts(product, allProductsArray)
  const [selectedOptions, setSelectedOptions] = useState({
    color: null,
    condition: null,
    branch: null
  })
  const [loading, setLoading] = useState(true)
  const scrollRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const checkArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanLeft(scrollLeft > 0);
    setCanRight(scrollLeft + clientWidth < scrollWidth - 1); // -1 for float errs
  };

  const scrollByAmount = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8; // scroll ~80% of visible area
    el.scrollBy({ left: dir * amount, behavior: "smooth" });
  };

  useEffect(() => {
    checkArrows();
    const el = scrollRef.current;
    if (!el) return;
    const onResize = () => checkArrows();
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    // also re-check when images change
    return () => ro.disconnect();
  }, [loading]);

  const itemSize = 120;

   // --- SỬA ĐỔI DỮ LIỆU ĐẦU VÀO CHO PHÙ HỢP ---
  const [productName, setProductName] = useState("");
  const [images, setImages] = useState([]);
  const [productColor, setProductColor] = useState([]);
  const [priceForSale, setPriceForSale] = useState("");
  const [priceDefault, setPriceDefault] = useState("");
  const [condition, setCondition] = useState("");
  const [, setVideoUrl] = useState("");
  const [ytbVideoId, setYtbVideoId] = useState("");


  useEffect(() => {
    const product = allProductsArray.find(item => String(item.id) === String(id));
    if (product)
      setIsProduct(false)
    setProduct(product || null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function extractYoutubeVideoId(url) {
    const match = url.match(/(?:[?&]v=|youtu\.be\/|embed\/)([\w-]{11})/)
    return match ? match[1] : null
  }

  const getPostById = async (id) => {
    if (!id) {
      setCurrentPost("");
      return;
    }
    const docRef = doc(db, 'productPosts', id);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      const data = snapshot.data();
      setCurrentPost(data.content)
    } else {
      setCurrentPost("")
    }
  };

  useEffect(() => {
    if (product?.post) {
      getPostById(product.post)
    }
  }, [product]);


  useEffect(() => {
    async function fetchYoutubeTitle() {
      if (!ytbVideoId) {
        setYoutubeTitle('')
        return
      }
      try {
        const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${ytbVideoId}&format=json`)
        if (!res.ok) throw new Error('Failed to fetch')
        const data = await res.json()
        setYoutubeTitle(data.title || '')
      } catch {
        setYoutubeTitle('')
      }
    }
    fetchYoutubeTitle()
  }, [ytbVideoId])

  useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(timer)
  }, [product])

  const handleSelectOption = (type, value) => {
    setSelectedOptions(prev => {
      const isSame = prev[type] === value
      return { ...prev, [type]: isSame ? null : value }
    })
  }

  function getThirdPart(name) {
    if (!name) return ''
    const parts = name.split(' - ')
    return parts.length >= 3 ? parts[2] : name
  }

 
  useEffect(() => {
    if (!product) return;

    setProductName(product.name || "");

    const rawImages = product.images || [];
    setImages(Array.isArray(rawImages) ? rawImages : rawImages.split(";;"));

    setProductColor(product.colors || product.color || []);

    setPriceForSale(
      product.priceForSale
        ? Number(product.priceForSale).toLocaleString("vi-VN", {
          style: "currency",
          currency: "VND",
        })
        : ""
    );

    setPriceDefault(
      product.priceDefault
        ? Number(product.priceDefault).toLocaleString("vi-VN", {
          style: "currency",
          currency: "VND",
        })
        : ""
    );

    setCondition(product.condition || "");

    // 🔹 YouTube
    const url = product.youtubeUrl || "https://www.youtube.com/watch?v=hwsKMrkCalE";
    setVideoUrl(url);
    setYtbVideoId(extractYoutubeVideoId(url));
  }, [product]);

  if (isProduct) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <Empty description="Sản phẩm không tồn tại" />
      </div>
    )
  }

  return (
    <div>
      <Breadcum
        content={[
          {
            label: (
              <>
                <svg
                  width="18"
                  height="18"
                  fill="none"
                  viewBox="0 0 24 24"
                  style={{ display: 'inline', verticalAlign: 'middle' }}
                >
                  <path
                    d="M3 10.75L12 4l9 6.75"
                    stroke="#6B7280"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M4.5 10.75V19a1 1 0 001 1h3.5v-4.25a1 1 0 011-1h2a1 1 0 011 1V20H18.5a1 1 0 001-1v-8.25"
                    stroke="#6B7280"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="ml-1">Trang chủ</span>
              </>
            ),
            onClick: () => navigate(routePath.home)
          },
          {
            label: product.category || 'Danh mục',
            onClick: () => {
              dispatch(resetFilter())
              dispatch(setCategory(product.category))
              navigate(routePath.product)
            }
          },
          {
            label: getThirdPart(productName),
            onClick: () => { },
            active: true
          }
        ]}
      />
      <h2 className="m-0 font-bold text-2xl mb-5">
        {loading ? (
          <Skeleton.Input active size="default" style={{ width: 200 }} />
        ) : (
          getThirdPart(productName)
        )}
      </h2>
      <Row gutter={24}>
        <Col xs={24} md={14}>
          <div
            className="flex flex-col lg:flex-row gap-5 text-white rounded-lg p-8 mb-4 md:animate-shake"
            style={{
              background:
                'linear-gradient(135deg, #FF8F2Ccc 0%, #FF9231b3 60%, #FFD8B0cc 100%)'
            }}
          >
            <div className="w-full md:w-[300px] h-[300px] bg-gray-200 rounded-xl mb-4 lg:mb-0 flex items-center justify-center overflow-hidden">
              {loading ? (
                <Skeleton.Image style={{ width: 300, height: 300 }} active />
              ) : Array.isArray(images) && images.length > 0 ? (
                <img
                  src={images[selectedImage]}
                  alt={productName}
                  className="rounded-lg object-cover w-full h-full transition-all duration-300 hover:scale-110 hover:brightness-110 cursor-pointer"
                />
              ) : (
                <span className="text-gray-300">No Image</span>
              )}
            </div>
            <div className="flex-1 flex flex-col">
              <div className="!font-semibold !text-[21px] mb-2 text-center lg:text-center">
                TÍNH NĂNG NỔI BẬT
              </div>
              <ul className="m-0 pl-4 pr-4 list-none text-justify">
                {loading ? (
                  Array(4)
                    .fill(0)
                    .map((_, idx) => (
                      <li key={idx} className="mb-2">
                        <Skeleton.Input
                          active
                          size="small"
                          style={{ width: 200 }}
                        />
                      </li>
                    ))
                ) : product.features ? (
                  <div className="text-[15px]">
                    <div className="whitespace-pre-line p-2">
                      <div dangerouslySetInnerHTML={{ __html: product.features }} />
                    </div>
                  </div>
                ) : (
                  <li className="mb-2">Chưa cập nhật tính năng nổi bật...</li>
                )}
              </ul>
            </div>
          </div>
          {/* <div className="flex gap-2 mb-4">
            {loading
              ? Array(3)
                .fill(0)
                .map((_, idx) => (
                  <Skeleton.Image
                    key={idx}
                    style={{ width: 60, height: 60 }}
                    active
                  />
                ))
              : Array.isArray(images) &&
              images.length > 1 &&
              images.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`border ${selectedImage === idx
                    ? 'border-orange-500'
                    : 'border-gray-300'
                    } rounded-md p-0.5 cursor-pointer w-30 h-30 bg-white flex items-center justify-center box-border transition-all duration-200 hover:shadow-lg hover:scale-105`}
                >
                  <img
                    src={img}
                    alt={`thumb-${idx}`}
                    className="w-full h-full object-cover rounded transition-all duration-200 hover:brightness-110"
                  />
                </div>
              ))}
          </div> */}
          <div className="relative">
            {/* Scrollable thumbnails */}
            <div
              ref={scrollRef}
              onScroll={checkArrows}
              className="flex gap-2 mb-4 overflow-x-auto"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
              }}
            >
              <style>{`
          div::-webkit-scrollbar { display: none; height: 0; }
        `}</style>

              {loading
                ? Array(3)
                  .fill(0)
                  .map((_, idx) => (
                    <Skeleton.Image
                      key={`s-${idx}`}
                      style={{ width: itemSize, height: itemSize }}
                      active
                    />
                  ))
                : Array.isArray(images) &&
                images.length > 1 &&
                images.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`border ${selectedImage === idx ? "border-orange-500" : "border-gray-300"
                      } rounded-md p-0.5 cursor-pointer bg-white flex items-center justify-center box-border transition-all duration-200 hover:shadow-lg hover:scale-105`}
                    style={{
                      width: itemSize,
                      height: itemSize,
                      minWidth: itemSize,
                      flex: "0 0 auto",
                    }}
                  >
                    <img
                      src={img}
                      alt={`thumb-${idx}`}
                      className="w-full h-full object-cover rounded transition-all duration-200 hover:brightness-110"
                      draggable={false}
                    />
                  </div>
                ))}
            </div>

            {/* Left Button (overlay) */}
            {canLeft && (
              <button
                type="button"
                onClick={() => scrollByAmount(-1)}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 shadow px-2 py-2 transition hover:bg-white"
              >
                <LeftOutlined />
              </button>
            )}

            {/* Right Button (overlay) */}
            {canRight && (
              <button
                type="button"
                onClick={() => scrollByAmount(1)}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-20 rounded-full bg-white/90 shadow px-2 py-2 transition hover:bg-white"
              >
                <RightOutlined />
              </button>
            )}
          </div>
        </Col>

        <Col xs={24} md={10}>
          <div className="flex items-baseline gap-4 mb-4">
            <span
              className={`text-orange-600 font-bold ${isSmall ? 'text-[24px]' : 'text-[50px]'
                }`}
            >
              {loading ? (
                <Skeleton.Input active size="large" style={{ width: 120 }} />
              ) : (
                priceForSale
              )}
            </span>
            <span
              className={`text-gray-300 line-through ${isSmall ? 'text-[14px]' : 'text-[28px]'
                }`}
            >
              {loading ? (
                <Skeleton.Input
                  active
                  size="default"
                  style={{ width: 80 }}
                />
              ) : priceDefault ? (
                priceDefault
              ) : (
                ''
              )}
            </span>
          </div>

          {/* Color Options */}
          <div className="mb-3">
            <div className="font-semibold mb-1">Màu sắc</div>
            <div className="flex gap-2">

              {loading
                ? Array(2)
                  .fill(0)
                  .map((_, idx) => (
                    <Skeleton.Button
                      key={idx}
                      active
                      size="small"
                      style={{ width: 60 }}
                    />
                  ))
                : (Array.isArray(productColor) ? productColor : [productColor]).map((color, idx, arr) => {
                  const isSingleColor = arr.length === 1;
                  const isSelected = isSingleColor || selectedOptions.color === color;

                  return (
                    <span
                      key={idx}
                      className={`rounded-md px-4 py-1 font-medium cursor-${isSingleColor ? 'default' : 'pointer'} border transition-colors duration-150 ${isSelected
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-gray-800 border-gray-300'
                        }`}
                      style={{ minWidth: 60, display: 'inline-block', textAlign: 'center' }}
                      onClick={() => {
                        if (!isSingleColor) handleSelectOption('color', color);
                      }}
                    >
                      {color}
                    </span>
                  );
                })}
            </div>
          </div>

          <div className="mb-3">
            <div className="font-semibold mb-1">Tình trạng</div>
            <div className="flex gap-2">
              {loading ? (
                <Skeleton.Button active size="small" style={{ width: 80 }} />
              ) : (
                <span
                  className={`rounded-md px-4 py-1 font-medium ${'cursor-default'
                    } border transition-colors duration-150 bg-orange-500 text-white border-orange-500`}
                  style={{
                    minWidth: 80,
                    display: 'inline-block',
                    textAlign: 'center',
                  }}
                >
                  {condition}
                </span>
              )}
            </div>
          </div>

          {/* Stock Info */}
          <div className="mb-3">
            <div className="font-semibold mb-1">Chi nhánh mua hàng</div>
            <div className="flex gap-4">
              {loading
                ? Array(2)
                  .fill(0)
                  .map((_, idx) => (
                    <Skeleton.Button
                      key={idx}
                      active
                      size="large"
                      style={{ width: 120, height: 60 }}
                    />
                  ))
                : (
                  <>
                    <div
                      className={`rounded-lg p-2 text-center cursor-pointer ${selectedOptions.branch === 'HÀ NỘI'
                        ? 'bg-orange-500 text-white border'
                        : 'border border-[#999999] bg-white'
                        }`}
                      onClick={
                        () => window.open('https://zalo.me/' + PHONE_NUMBER.HA_NOI, '_blank')
                      }
                    >
                      <div className="font-semibold">HÀ NỘI</div>
                      <div className="font-semibold">
                        {"Zalo: " + formatVNPhoneNumber(PHONE_NUMBER.HA_NOI)}
                      </div>
                    </div>
                    <btn
                      className={`rounded-lg p-2 text-center cursor-pointer ${selectedOptions.branch === 'ĐÀ NẴNG'
                        ? 'bg-orange-500 text-white border'
                        : 'border border-[#999999] bg-white'
                        }`}
                      onClick={
                        () => window.open('https://zalo.me/' + PHONE_NUMBER.DA_NANG, '_blank')
                      }
                    >
                      <div className="font-semibold">ĐÀ NẴNG</div>
                      <div className="font-semibold">
                        {"Zalo: " + formatVNPhoneNumber(PHONE_NUMBER.DA_NANG)}
                      </div>
                    </btn>
                  </>
                )}
            </div>
          </div>
        </Col>
      </Row>

      <h1>Sản phẩm tương tự</h1>
      <div>
        <Row gutter={24}>
          {loading
            ? Array(4)
              .fill(0)
              .map((_, idx) => (
                <Col xs={24} md={8} lg={6} key={idx} className="mt-4">
                  <Skeleton active avatar paragraph={{ rows: 4 }} />
                </Col>
              ))
            : relatedProducts.map((item, idx) => (
              <Col xs={24} md={8} lg={6} key={item.id || idx} className="mt-4">
                <ProductCard
                  product={item}
                  onClickCard={() => setLoading(true)}
                />
              </Col>
            ))}
        </Row>
      </div>

      <Row gutter={24} className="mt-8">
        <Col xs={24} md={15} className="bg-white py-8">
          <div className="text-black text-base mb-2 bg-gray-200 p-3 rounded-md mx-4">
            <h3 className="text-lg text-orange-400 text-center font-semibold mb-2">
              Đặc Điểm Nổi Bật
            </h3>
            <ul className="m-0 pl-4 pr-4 list-none text-justify">
              {loading ? (
                Array(4)
                  .fill(0)
                  .map((_, idx) => (
                    <li key={idx} className="mb-2">
                      <Skeleton.Input
                        active
                        size="small"
                        style={{ width: 200 }}
                      />
                    </li>
                  ))
              ) : product.description ? (
                <div className="text-[15px]">
                  <div className="whitespace-pre-line p-2">
                    <div dangerouslySetInnerHTML={{ __html: product.description }} />
                  </div>
                </div>
              ) : (
                <li className="mb-2">Chưa cập nhật đặc điểm nổi bật...</li>
              )}
            </ul>
          </div>
          <div className="text-black text-base mb-2 mx-4">
            <div dangerouslySetInnerHTML={{ __html: currentPost }} />
          </div>
        </Col>

        <Col xs={24} md={9}>
          <div className="bg-white rounded-lg shadow-lg">
            {loading ? (
              <Skeleton
                active
                paragraph={{
                  rows: 8,
                  width: ['60%', '40%', '50%', '70%', '60%', '50%', '40%', '60%']
                }}
              />
            ) : (
              (() => {
                const rows = parseStringToTableInfo(product.tableInfo)
                if (
                  !rows.length ||
                  (rows.length === 1 && !rows[0].key && !rows[0].value)
                ) {
                  return <div className='p-2'>Chưa cập nhật thông tin sản phẩm...</div>
                }
                return (
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'separate',
                      borderSpacing: 0,
                      borderRadius: 6,
                      overflow: 'hidden',
                      background: '#fff',
                      boxShadow: '4px 4px 4px 0 rgba(0,0,0,0.25)'
                    }}
                  >
                    <tbody>
                      {rows.map((row, idx) => (
                        <tr
                          key={idx}
                          style={{
                            background: idx % 2 === 0 ? '#ECECEC' : '#fff'
                          }}
                        >
                          <td
                            style={{
                              fontWeight: 'bold',
                              padding: '6px 10px', // giảm padding
                              border: 'none',
                              fontSize: 16
                            }}
                          >
                            {row.key}
                          </td>
                          <td
                            style={{
                              minWidth: 200,
                              padding: '6px 10px',
                              border: 'none',
                              fontSize: 16
                            }}
                          >
                             <div dangerouslySetInnerHTML={{ __html: row.value }} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )
              })()
            )}
          </div>

          {/* Hiển thị video YouTube */}
          {product.youtubeUrl && (
            <div className="mt-6 flex justify-center">
              <div className="bg-white rounded-lg shadow-lg flex flex-col items-center p-4 gap-4 w-full max-w-[560px] mx-auto">
                {/* Tiêu đề nằm trên và dọc toàn bộ card */}
                <span className="text-2xl font-semibold text-orange-500 block mb-2 w-full">Video đánh giá sản phẩm</span>
                <div className="flex flex-col md:flex-row items-center w-full gap-4">
                  {/* Video bên trái */}
                  <div style={{ width: 220, minWidth: 200, maxWidth: 220 }}>
                    <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                      <iframe
                        src={
                          ytbVideoId
                            ? `https://www.youtube.com/embed/${ytbVideoId}`
                            : 'https://www.youtube.com/embed/hwsKMrkCalE'
                        }
                        title="YouTube video"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                      />
                    </div>
                  </div>
                  {/* Chữ bên phải */}
                  <div className="flex-1 flex h-full mt-4 md:mt-0">
                    <span className="text-xl font-semibold">{youtubeTitle.length > 100 ? youtubeTitle.slice(0, 100) + '...' : youtubeTitle}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Col>
      </Row>

    </div>
  )
}


export default ProductDetail