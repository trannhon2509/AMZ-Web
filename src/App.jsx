import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';

// New structure imports
import { ScrollToTop } from './components/common';
import AppRoute from './configs/router';
import { db } from './lib/firebase';
import { useFirestore } from './hooks/useFirestore';
import { clearAllCategories, addProductToCategory } from './store/slices/productsSlice';
import { COLLECTION_TO_CATEGORY } from './constants';

// Map collection names to new category keys
const COLLECTION_TO_CATEGORY_KEY = {
  '01-nhet-tai-cu': 'nhet-tai-cu',
  '02-chup-tai-cu': 'chup-tai-cu',
  '03-di-dong-cu': 'di-dong-cu',
  '04-de-ban-cu': 'de-ban-cu',
  '05-loa-karaoke': 'loa-karaoke',
  '06-hang-newseal': 'hang-newseal',
};

function AppContent() {
  const { getAllDocsWithSubcollections } = useFirestore(db);
  const dispatch = useDispatch();

  useEffect(() => {
    const collections = Object.keys(COLLECTION_TO_CATEGORY);

    const fetchData = async () => {
      const allProducts = await getAllDocsWithSubcollections(collections);
      dispatch(clearAllCategories());
      
      allProducts.forEach((product) => {
        const categoryKey = COLLECTION_TO_CATEGORY_KEY[product.collection];
        if (categoryKey) {
          dispatch(addProductToCategory({ 
            category: categoryKey, 
            product 
          }));
        }
      });
    };
    
    fetchData();
  }, [dispatch, getAllDocsWithSubcollections]);
 


  return (
    <>
      <ScrollToTop />
      <Routes>
        {AppRoute.map((route, index) => {
          const Layout = route.layout || React.Fragment;
          const Page = route.page;
          return (
            <Route
              key={index}
              path={route.path}
              element={
                <Layout>
                  <Page />
                </Layout>
              }
            />
          );
        })}
      </Routes>
    </>

  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;