import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

import { useCallback } from "react";
import { parseProductFromArray } from "../utils/product.utils";

export const useFirestore = (db, collectionName = "home") => {
  const colRef = collection(db, collectionName);

  const getAllDocs = useCallback(async () => {
    const snapshot = await getDocs(colRef);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  }, [colRef]);

  // const getDocById = useCallback(async (id) => {
  //   const docRef = doc(db, collectionName, id);
  //   const snapshot = await getDoc(docRef);
  //   return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
  // }, [db, collectionName]);

  const addDocData = useCallback(async (data) => {
    const docRef = await addDoc(colRef, data);
    return docRef.id;
  }, [colRef]);

  const updateDocData = useCallback(async (id, data) => {
    const docRef = doc(db, collectionName, id);
    await updateDoc(docRef, data);
  }, [db, collectionName]);

  const deleteDocData = useCallback(async (id) => {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  }, [db, collectionName]);

  const getAllDocsWithSubcollections = useCallback(
    async (collectionNames = []) => {
      const allProducts = [];

      for (const name of collectionNames) {
        const colRef = collection(db, name);
        const snapshot = await getDocs(colRef);

        for (const docSnap of snapshot.docs) {
          const rawDoc = docSnap.data();

          for (const [key, value] of Object.entries(rawDoc)) {
            if (key === "id") continue;

            if (typeof value === "string") {
              const rawArray = value
                .split("|")
                .map((item) => (item === "null" ? "" : item.trim()));

              // Insert key as id at the beginning
              rawArray.unshift(key);

              const product = parseProductFromArray(rawArray);
              allProducts.push(product);
            }
          }
        }
      }

      return allProducts;
    },
    [db]
  );

  return {
    getAllDocsWithSubcollections,
    getAllDocs,
    addDocData,
    updateDocData,
    deleteDocData,
  };
};