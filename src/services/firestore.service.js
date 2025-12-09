import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export const createFirestoreService = (collectionName) => {
  const colRef = collection(db, collectionName);

  return {
    getAll: async () => {
      const snapshot = await getDocs(colRef);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    },

    getById: async (id) => {
      const docRef = doc(db, collectionName, id);
      const snapshot = await getDoc(docRef);
      return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
    },

    add: async (data) => {
      const docRef = await addDoc(colRef, {
        ...data,
        createdAt: new Date().toISOString(),
      });
      return docRef.id;
    },

    update: async (id, data) => {
      const docRef = doc(db, collectionName, id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString(),
      });
    },

    delete: async (id) => {
      const docRef = doc(db, collectionName, id);
      await deleteDoc(docRef);
    },

    getWhere: async (field, operator, value) => {
      const q = query(colRef, where(field, operator, value));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    },

    getPaginated: async ({ pageSize = 10, lastDoc = null, sortField = 'createdAt', sortOrder = 'desc' }) => {
      let q = query(colRef, orderBy(sortField, sortOrder), limit(pageSize));
      if (lastDoc) {
        q = query(colRef, orderBy(sortField, sortOrder), startAfter(lastDoc), limit(pageSize));
      }
      const snapshot = await getDocs(q);
      return {
        docs: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        lastDoc: snapshot.docs[snapshot.docs.length - 1] || null,
        hasMore: snapshot.docs.length === pageSize,
      };
    },

    subscribe: (callback) => {
      return onSnapshot(colRef, (snapshot) => {
        const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        callback(docs);
      });
    },

    subscribeToDoc: (id, callback) => {
      const docRef = doc(db, collectionName, id);
      return onSnapshot(docRef, (snapshot) => {
        callback(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
      });
    },
  };
};

export const productsService = createFirestoreService('productStore');
export const postsService = createFirestoreService('postService');
export const homeSettingsService = createFirestoreService('homeSettingService');
export const brandsService = createFirestoreService('brands');
export const categoriesService = createFirestoreService('categories');
export const colorsService = createFirestoreService('colors');
