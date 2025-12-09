import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import CountSale from './CountSale';
import BannerCustom from './BannerCustom';
import BannerCustom2 from './BannerCustom2';
import Feeback from './Feeback';
import VideoBanner from './VideoBanner';
import { ProductGrid } from '../../components/product';

import iconPopular from '../../assets/iconPopular.png';
import fireIcon from '../../assets/fire.png';

import {
  selectFilteredBestSellers,
  selectFilteredOnSale,
  selectBestSellerFilter,
  selectOnSaleFilter,
  setBestSellerFilter,
  setOnSaleFilter,
  setAllProducts,
} from '../../store/slices/productsSlice';
import { 
  getAllTaiNgheNhetTai, 
  getAllLoaDeBan, 
  getAllLoaKaraoke, 
  getAllNewSealTaiNghe, 
  getAllTaiNgheChupTai, 
  getAllLoaDiDong 
} from '../../utils/product.firestore';
import { parseAllRawProducts } from '../../utils/product.utils';
import { useHomeSettingService } from '../../services/settings.service';

function Home() {
  const dispatch = useDispatch();
  const { getHomeSettingsWithStore } = useHomeSettingService();
  
  const home = useSelector((state) => state.settings.homeSettings);
  const bestSellers = useSelector(selectFilteredBestSellers);
  const onSaleProducts = useSelector(selectFilteredOnSale);
  const bestSellerFilter = useSelector(selectBestSellerFilter);
  const onSaleFilter = useSelector(selectOnSaleFilter);
  
  const hasLoaded = React.useRef(false);

  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;

    const collections = new Array(6).fill(null);
    let loadedCount = 0;

    const onAllLoaded = () => {
      const allRaw = collections.flat();
      dispatch(setAllProducts(parseAllRawProducts(allRaw)));
    };

    const createHandler = (index) => (data) => {
      collections[index] = data || [];
      loadedCount++;
      if (loadedCount === 6) onAllLoaded();
    };

    const unsubscribes = [
      getAllTaiNgheNhetTai(createHandler(0)),
      getAllLoaDeBan(createHandler(1)),
      getAllLoaKaraoke(createHandler(2)),
      getAllNewSealTaiNghe(createHandler(3)),
      getAllTaiNgheChupTai(createHandler(4)),
      getAllLoaDiDong(createHandler(5)),
    ];

    return () => unsubscribes.forEach((unsub) => unsub?.());
  }, [dispatch]);

  useEffect(() => {
    getHomeSettingsWithStore();
    console.log('Fetching home settings');
  }, [getHomeSettingsWithStore]);

  return (
    <div className="flex flex-col gap-6">
      <VideoBanner />
      <CountSale endDate={home?.endDate} content={home?.content} />
      <BannerCustom />
      <ProductGrid
        title={
          <span className="flex gap-2">
            <b>Top bán chạy</b>
            <img width={34} height={24} src={iconPopular} alt="" />
          </span>
        }
        buttons={[
          {
            label: 'Top tai nghe',
            type: 'primary',
            className: '!font-semibold !bg-[#D65312]',
            onClick: () => dispatch(setBestSellerFilter('Tai nghe')),
            category: 'Tai nghe',
          },
          {
            label: 'Top loa',
            className: '!font-semibold',
            onClick: () => dispatch(setBestSellerFilter('Loa')),
            category: 'Loa',
          },
        ]}
        products={bestSellers}
        banners={[
          { index: 0, image: home?.[0]?.topSellingImage1 || '' },
          { index: 6, image: home?.[0]?.topSellingImage2 || '' },
        ]}
        activeCategory={bestSellerFilter}
      />
      <BannerCustom2 />
      <ProductGrid
        title={
          <span className="flex gap-2">
            <b>Deal cực cháy - Mua ngay kẻo lỡ</b>
            <img width={34} height={24} src={fireIcon} alt="" />
          </span>
        }
        buttons={[
          {
            label: 'Tai nghe đang sale',
            type: 'primary',
            className: '!font-semibold !bg-[#D65312]',
            onClick: () => dispatch(setOnSaleFilter('Tai nghe')),
            category: 'Tai nghe',
          },
          {
            label: 'Loa đang sale',
            className: '!font-semibold',
            onClick: () => dispatch(setOnSaleFilter('Loa')),
            category: 'Loa',
          },
        ]}
        products={onSaleProducts}
        banners={[
          { index: 0, image: home?.[0]?.hotDealImage1 || '' },
          { index: 6, image: home?.[0]?.hotDealImage1 || '' },
        ]}
        activeCategory={onSaleFilter}
      />
      <Feeback />
    </div>
  );
}

export default Home;