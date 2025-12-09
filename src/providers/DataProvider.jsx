import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { setAllProducts, selectAllProducts } from '../store/slices/productsSlice';
import { setHomeSettings } from '../store/slices/settingsSlice';
import { setIsLoading, setError } from '../store/slices/uiSlice';
import { 
  PRODUCT_COLLECTION_NAMES, 
  SERVICE_COLLECTIONS, 
  COLLECTION_TO_CATEGORY, 
  CATEGORY_DISPLAY_NAMES,
  FILTER_VALUES,
} from '../constants';
import { Product } from '../entities';

const parseProductData = (value, collectionCode) => {
  const product = Product.fromPipeString(
    value, 
    collectionCode, 
    (code) => COLLECTION_TO_CATEGORY[code] || CATEGORY_DISPLAY_NAMES.DI_DONG
  );
  return product ? product.toPlainObject() : null;
};

const parseRawItems = (rawItems, collectionCode) => {
  const products = [];
  rawItems.forEach(item => {
    Object.entries(item).forEach(([id, value]) => {
      if (id === FILTER_VALUES.RESERVED_ID) return;
      const product = parseProductData(value, collectionCode);
      if (product) {
        product.id = id;
        products.push(product);
      }
    });
  });
  return products;
};

export function DataProvider({ children }) {
  const dispatch = useDispatch();
  const hasInitialized = useRef(false);
  const existingProducts = useSelector(selectAllProducts);
  const hasPersistedData = existingProducts.length > 0;

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    if (!hasPersistedData) dispatch(setIsLoading(true));

    const unsubscribes = [];
    const collectionsData = {};
    let loadedCount = 0;

    const onAllCollectionsLoaded = () => {
      dispatch(setAllProducts(Object.values(collectionsData).flat()));
      dispatch(setIsLoading(false));
    };

    PRODUCT_COLLECTION_NAMES.forEach(collectionName => {
      const unsub = onSnapshot(
        collection(db, collectionName),
        (snapshot) => {
          collectionsData[collectionName] = parseRawItems(
            snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })),
            collectionName
          );
          loadedCount++;
          if (loadedCount >= PRODUCT_COLLECTION_NAMES.length) onAllCollectionsLoaded();
        },
        (err) => dispatch(setError(err.message))
      );
      unsubscribes.push(unsub);
    });

    const unsubSettings = onSnapshot(
      collection(db, SERVICE_COLLECTIONS.HOME_SETTINGS),
      (snapshot) => dispatch(setHomeSettings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))),
      () => {}
    );
    unsubscribes.push(unsubSettings);

    return () => unsubscribes.forEach(unsub => unsub());
  }, [dispatch, hasPersistedData]);

  return children;
}

export default DataProvider;
