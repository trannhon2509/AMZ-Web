import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

const createCollectionListener = (collectionName, callback) => {
  const colRef = collection(db, collectionName);
  return onSnapshot(colRef, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
};

export const getAllTaiNgheNhetTai = (callback) => createCollectionListener('01-nhet-tai-cu', callback);
export const getAllTaiNgheChupTai = (callback) => createCollectionListener('02-chup-tai-cu', callback);
export const getAllLoaDiDong = (callback) => createCollectionListener('03-di-dong-cu', callback);
export const getAllLoaDeBan = (callback) => createCollectionListener('04-de-ban-cu', callback);
export const getAllLoaKaraoke = (callback) => createCollectionListener('05-loa-karaoke', callback);
export const getAllNewSealTaiNghe = (callback) => createCollectionListener('06-hang-newseal', callback);
