import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { getUserData, updateUserData } from '../services/userData';

const AppStateContext = createContext();

export const AppStateProvider = ({ children, user }) => {
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);

  const hydrated = useRef(false);

  const [income, setIncome] = useState(0);
  const [plannedIncome, setPlannedIncome] = useState('');

  const [goal, setGoal] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState(0);
  const [goalAutoAdd, setGoalAutoAdd] = useState('');

  const [manualBalance, setManualBalance] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [notes, setNotes] = useState([]);
  const [lastIncomeTime, setLastIncomeTime] = useState(0);

  useEffect(() => {
    if (!user?.uid) return;

    const load = async () => {
      setLoading(true);

      const data = await getUserData(user.uid);

      console.log('🔥 LOADED:', data);

      setIncome(data?.income ?? 0);
      setPlannedIncome(data?.plannedIncome ?? '');
      setGoal(data?.goal ?? '');
      setTargetAmount(data?.targetAmount ?? '');
      setSavedAmount(data?.savedAmount ?? 0);
      setGoalAutoAdd(data?.goalAutoAdd ?? '');
      setManualBalance(data?.manualBalance ?? '');
      setTransactions(data?.transactions ?? []);
      setNotes(data?.notes ?? []);
      setLastIncomeTime(data?.lastIncomeTime ?? 0);

      hydrated.current = true;
      setReady(true);
      setLoading(false);
    };

    load();
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) return;

    // ❌ не зберігаємо поки не завантажили дані
    if (!ready || !hydrated.current) return;

    const timeout = setTimeout(() => {
      console.log('💾 SAVING...');

      updateUserData(user.uid, {
        income,
        plannedIncome,
        goal,
        targetAmount,
        savedAmount,
        goalAutoAdd,
        manualBalance,
        transactions,
        notes,
        lastIncomeTime,
      });
    }, 700);

    return () => clearTimeout(timeout);
  }, [
    user?.uid,
    ready,
    income,
    plannedIncome,
    goal,
    targetAmount,
    savedAmount,
    goalAutoAdd,
    manualBalance,
    transactions,
    notes,
    lastIncomeTime,
  ]);

  return (
    <AppStateContext.Provider
      value={{
        loading,

        income,
        setIncome,
        plannedIncome,
        setPlannedIncome,

        goal,
        setGoal,
        targetAmount,
        setTargetAmount,
        savedAmount,
        setSavedAmount,
        goalAutoAdd,
        setGoalAutoAdd,

        manualBalance,
        setManualBalance,

        transactions,
        setTransactions,

        notes,
        setNotes,

        lastIncomeTime,
        setLastIncomeTime,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => useContext(AppStateContext);