import React, { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { ProductGrid } from '../../components/product'
import { Grid } from 'antd'

import { selectAllProducts } from '../../store/slices/productsSlice'
import { selectBrands, selectCategory, selectPriceRanges } from '../../store/slices/filtersSlice'
import { selectPosts } from '../../store/slices/postsSlice'
import { FILTER_VALUES, BESTSELLER_VALUES, SORT_KEYS } from '../../constants'

const { useBreakpoint } = Grid

const SORT_OPTIONS = [
  { label: 'Bán chạy nhất', value: SORT_KEYS.BESTSELLER },
  { label: 'Khuyến mãi hot', value: SORT_KEYS.HOTDEAL },
  { label: 'Giá tăng dần', value: SORT_KEYS.ASC },
  { label: 'Giá giảm dần', value: SORT_KEYS.DESC },
]

const SORT_COMPARATORS = {
  [SORT_KEYS.BESTSELLER]: (a, b) => (b.isBestSeller === BESTSELLER_VALUES.YES ? 1 : 0) - (a.isBestSeller === BESTSELLER_VALUES.YES ? 1 : 0),
  [SORT_KEYS.HOTDEAL]: (a, b) => (Number(b.salePercent) || 0) - (Number(a.salePercent) || 0),
  [SORT_KEYS.ASC]: (a, b) => Number(a.priceForSale) - Number(b.priceForSale),
  [SORT_KEYS.DESC]: (a, b) => Number(b.priceForSale) - Number(a.priceForSale),
}

function Product() {
  const [selectedSort, setSelectedSort] = useState(SORT_KEYS.BESTSELLER)
  const screens = useBreakpoint()
  const isSmall = !screens.md
  const isMedium = screens.md && !screens.lg
  
  const allProducts = useSelector(selectAllProducts)
  const category = useSelector(selectCategory)
  const brands = useSelector(selectBrands)
  const priceRanges = useSelector(selectPriceRanges)
  const posts = useSelector(selectPosts)

  const filteredProducts = useMemo(() => {
    let result = [...allProducts]

    if (category && category !== FILTER_VALUES.ALL_PRODUCTS) {
      result = result.filter(p => p.category === category)
    }

    if (brands.length > 0) {
      result = result.filter(p => brands.includes(p.brand))
    }

    if (priceRanges.length > 0) {
      result = result.filter(p => {
        const price = Number(p.priceForSale) || 0
        return priceRanges.some(([min, max]) => price >= min && price <= max)
      })
    }

    const comparator = SORT_COMPARATORS[selectedSort]
    if (comparator) result.sort(comparator)

    return result
  }, [allProducts, category, brands, priceRanges, selectedSort])

  const randomPost = useMemo(() => {
    if (posts.length === 0) return null
    return posts[Math.floor(Math.random() * posts.length)]
  }, [posts])

  const handleSortClick = (option) => {
    setSelectedSort(option.value)
  }

  return (
    <div>
      <div
        className={
          `bg-[#FFFFFF] rounded-[10px] px-4 py-3 mb-4 flex items-center gap-3` +
          (isSmall ? ' flex-col items-start mt-3 gap-2' : '')
        }
      >
        {!(isSmall || isMedium) && (
          <span
            className={`font-medium text-[#222] mr-2 text-nowrap ${
              isSmall ? 'text-[16px]' : isMedium ? 'text-[14px]' : 'text-[20px]'
            }`}
          >
            Sắp xếp theo
          </span>
        )}
        <div className="flex gap-2 w-full overflow-x-auto">
          {SORT_OPTIONS.map(option => (
            <button
              key={option.value}
              className={
                (selectedSort === option.value
                  ? "border border-[#D65312] text-[#D65312] bg-white font-medium focus:outline-none"
                  : "border border-[#e0e0e0] text-[#222] bg-white font-medium focus:outline-none hover:border-[#D65312]") +
                ` rounded-[10px] ${
                  isSmall ? 'p-1 text-[10px]' : isMedium ? 'px-1 py-1 text-[12px]' : 'px-6 py-1 text-[20px]'
                }`
              }
              onClick={() => handleSortClick(option)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      
      {filteredProducts.length === 0 ? (
        <div>Không có sản phẩm phù hợp</div>
      ) : (
        <ProductGrid products={filteredProducts} />
      )}
      
      <div className='mt-[30px]'>
        {randomPost ? (
          <div className="grid grid-cols-1 gap-4">
            <div key={randomPost.id} className="rounded-lg">
              <h1 className="text-[21px] be-vietnam-pro-medium font-semibold">{randomPost.title}</h1>
              <div
                className="text-gray-600 be-vietnam-pro"
                dangerouslySetInnerHTML={{ __html: randomPost.content }}
              />
            </div>
          </div>
        ) : (
          <div>Không có bài viết nào</div>
        )}
      </div>
    </div>
  )
}

export default Product
