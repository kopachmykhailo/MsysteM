import { doc, getDoc, setDoc } from 'firebase/firestore';

import { db as database } from '../firebase';

export const getUserData = async (uid) => {
  if (!uid) return null;

  const reference = doc(database, 'users', uid);
  const snap = await getDoc(reference);

  if (!snap.exists()) {
    const defaultData = {
      income: 0,
      plannedIncome: '',
      goal: '',
      targetAmount: '',
      savedAmount: 0,
      goalAutoAdd: '',
      manualBalance: '',
      transactions: [],
      notes: [],
      lastIncomeTime: 0,
    };

    await setDoc(reference, defaultData);
    return defaultData;
  }

  return snap.data();
};

export const updateUserData = async (uid, data) => {
  if (!uid) return;

  const reference = doc(database, 'users', uid);

  await setDoc(reference, data, { merge: true });
};