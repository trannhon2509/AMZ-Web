import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

const PRODUCT_COLLECTIONS = [
  '01-nhet-tai-cu',
  '04-de-ban-cu',
  '05-loa-karaoke',
  '06-hang-newseal',
  '02-chup-tai-cu',
  '03-di-dong-cu',
];

const CATEGORY_MAP = {
  '01-nhet-tai-cu': 'Tai nghe nhét tai cũ',
  '05-loa-karaoke': 'Loa karaoke cũ',
  '04-de-ban-cu': 'Loa để bàn cũ',
  '06-hang-newseal': 'Hàng newseal',
  '02-chup-tai-cu': 'Tai nghe chụp tai cũ',
  '03-di-dong-cu': 'Loa di động cũ',
};

const parseProductData = (value) => {
  if (!value || typeof value !== 'string') return null;
  const [
    code, , brand, name, color, priceForSale, priceDefault,
    salePercent, isBestSeller, condition, images, description,
    features, tableInfo, videoUrl
  ] = value.split('|');
  
  const category = CATEGORY_MAP[code] || 'Loa di động cũ';
  
  return {
    name: name || '',
    status: 'active',
    isBestSeller: isBestSeller || '0',
    colors: color ? color.split(',') : [],
    condition: condition ? [condition] : [],
    priceDefault: Number(priceDefault) || 0,
    priceForSale: Number(priceForSale) || 0,
    salePercent: Number(salePercent) || 0,
    inventories: 0,
    brand: brand || '',
    category,
    tags: '',
    description: description || '',
    highlights: features || '',
    images: images ? images.split(';;').filter(Boolean) : [],
    tableInfo: tableInfo || '',
    sku: `${brand?.replace(/\s/g, '-') || ''}-${name?.replace(/\s/g, '-') || ''}-${color?.replace(/\s/g, '-') || ''}`,
    product_type: category,
    videoUrl: videoUrl || '',
  };
};

const parseRawItems = (rawItems) => {
  const products = [];
  rawItems.forEach(item => {
    Object.entries(item).forEach(([id, value]) => {
      if (id === 'id') return;
      const product = parseProductData(value);
      if (product) products.push(product);
    });
  });
  return products;
};

export const firebaseApi = createApi({
  reducerPath: 'firebaseApi',
  baseQuery: fakeBaseQuery(),
  tagTypes: ['Products', 'HomeSettings'],
  endpoints: (builder) => ({
    getAllProducts: builder.query({
      async queryFn() {
        try {
          const allRawItems = [];
          for (const colName of PRODUCT_COLLECTIONS) {
            const snapshot = await getDocs(collection(db, colName));
            const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
            allRawItems.push(...items);
          }
          return { data: parseRawItems(allRawItems) };
        } catch (error) {
          return { error: { message: error.message } };
        }
      },
      providesTags: ['Products'],
    }),

    getHomeSettings: builder.query({
      async queryFn() {
        try {
          const snapshot = await getDocs(collection(db, 'homeSettingService'));
          const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          return { data };
        } catch (error) {
          return { error: { message: error.message } };
        }
      },
      providesTags: ['HomeSettings'],
    }),

    updateHomeSetting: builder.mutation({
      async queryFn({ id, data }) {
        try {
          const docRef = doc(db, 'homeSettingService', id);
          await updateDoc(docRef, { ...data, updatedAt: new Date().toISOString() });
          return { data: { id, ...data } };
        } catch (error) {
          return { error: { message: error.message } };
        }
      },
      invalidatesTags: ['HomeSettings'],
    }),

    addHomeSetting: builder.mutation({
      async queryFn(data) {
        try {
          const docRef = await addDoc(collection(db, 'homeSettingService'), {
            ...data,
            createdAt: new Date().toISOString(),
          });
          return { data: { id: docRef.id, ...data } };
        } catch (error) {
          return { error: { message: error.message } };
        }
      },
      invalidatesTags: ['HomeSettings'],
    }),

    deleteHomeSetting: builder.mutation({
      async queryFn(id) {
        try {
          await deleteDoc(doc(db, 'homeSettingService', id));
          return { data: id };
        } catch (error) {
          return { error: { message: error.message } };
        }
      },
      invalidatesTags: ['HomeSettings'],
    }),
  }),
});

export const {
  useGetAllProductsQuery,
  useGetHomeSettingsQuery,
  useUpdateHomeSettingMutation,
  useAddHomeSettingMutation,
  useDeleteHomeSettingMutation,
} = firebaseApi;
