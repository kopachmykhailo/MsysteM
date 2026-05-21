import React, { useEffect, useRef, useState } from 'react';

import { useAppState } from '../../Context/AppStateContext';
import styles from './Dashboard.module.css';

const COOLDOWN_TIME = 1 * 60 * 1000;

const Dashboard = () => {
  const {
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
  } = useAppState();

  const [isEditingBalance, setIsEditingBalance] = useState(false);
  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [isEditingGoal, setIsEditingGoal] = useState(false);

  const [tick, setTick] = useState(Date.now());

  const lastIncomeTimeReference = useRef(0);

  const goalCardReference = useRef(null);
  const incomeCardReference = useRef(null);
  const balanceCardReference = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const path = e.composedPath?.() || [];

      if (!path.includes(goalCardReference.current)) setIsEditingGoal(false);
      if (!path.includes(incomeCardReference.current)) setIsEditingIncome(false);
      if (!path.includes(balanceCardReference.current)) setIsEditingBalance(false);
    };

    document.addEventListener('pointerdown', handleClickOutside, true);
    return () =>
      document.removeEventListener('pointerdown', handleClickOutside, true);
  }, []);

  const handleEnterClose = (setter) => (e) => {
    if (e.key === 'Enter') setter(false);
  };

  const safeManualBalance =
    manualBalance === '' || manualBalance === null
      ? 0
      : Number(manualBalance);

  const incomeTx = transactions
    .filter((i) => i.type === 'Дохід')
    .reduce((s, i) => s + Number(i.amount), 0);

  const expenseTx = transactions
    .filter((i) => i.type === 'Витрата')
    .reduce((s, i) => s + Number(i.amount), 0);

  const balance =
    safeManualBalance + incomeTx - expenseTx;

  const remainingMs =
    COOLDOWN_TIME - (tick - lastIncomeTimeReference.current);

  const isCooldownActive =
    remainingMs > 0 && lastIncomeTimeReference.current !== 0;

  const formatTime = (ms) => {
    const total = Math.max(0, Math.floor(ms / 1000));
    const min = String(Math.floor(total / 60)).padStart(2, '0');
    const sec = String(total % 60).padStart(2, '0');
    return `${min}:${sec}`;
  };

  const handleReceiveIncome = (e) => {
    e.stopPropagation();
    if (isCooldownActive) return;

    const salary = Number(plannedIncome);
    const auto = Number(goalAutoAdd || 0);

    if (!salary) return;

    const toGoal = goal ? auto : 0;
    const toBalance = salary - toGoal;

    if (goal && toGoal > 0) {
      setSavedAmount((p) => Number(p) + toGoal);
    }

    setManualBalance((p) =>
      String(Number(p) + toBalance)
    );

    lastIncomeTimeReference.current = Date.now();
    setTick(Date.now());
  };

  const expensesByMonth = transactions.reduce((accumulator, t) => {
    if (t.type !== 'Витрата') return accumulator;

    const month = new Date(t.date).getMonth() + 1;

    accumulator[month] = (accumulator[month] || 0) + Number(t.amount);
    return accumulator;
  }, {});

  const monthsWithData = Object.keys(expensesByMonth);

  const averageMonthlyExpenses =
    monthsWithData.length > 0
      ? Object.values(expensesByMonth).reduce((a, b) => a + b, 0) /
        monthsWithData.length
      : 0;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Панель керування бюджетом</h1>

      <div className={styles.cards}>

        {/* BALANCE */}
        <div
          ref={balanceCardReference}
          className={styles.card}
          onClick={() => setIsEditingBalance(true)}
        >
          <h2>Загальний баланс</h2>

          {isEditingBalance ? (
            <input
              className={styles.input}
              type="number"
              value={manualBalance}
              onChange={(e) => setManualBalance(e.target.value)}
              onBlur={() => setIsEditingBalance(false)}
              onKeyDown={handleEnterClose(setIsEditingBalance)}
              autoFocus
            />
          ) : (
            <p className={styles.money}>₴{balance}</p>
          )}
        </div>

        {/* INCOME */}
        <div
          ref={incomeCardReference}
          className={styles.card}
          onClick={() => setIsEditingIncome(true)}
        >
          <h2>Місячний дохід</h2>

          {isEditingIncome ? (
            <input
              className={styles.input}
              type="number"
              value={plannedIncome}
              onChange={(e) => setPlannedIncome(e.target.value)}
              onBlur={() => setIsEditingIncome(false)}
              onKeyDown={handleEnterClose(setIsEditingIncome)}
              autoFocus
            />
          ) : (
            <p className={styles.money}>₴{plannedIncome || 0}</p>
          )}

          {!isEditingIncome && plannedIncome && (
            isCooldownActive ? (
              <span className={styles.info}>
                Доступно через {formatTime(remainingMs)}
              </span>
            ) : (
              <button onClick={handleReceiveIncome} className={styles.addBtn}>
                Отримати дохід
              </button>
            )
          )}
        </div>

        {/* EXPENSES AVG */}
        <div className={styles.card}>
          <h2>Місячні витрати (середні)</h2>
          <p className={styles.money} style={{ color: '#ff6b6b' }}>
            -₴{Math.round(averageMonthlyExpenses)}
          </p>
        </div>

      </div>

      {/* GOAL */}
        <div className={styles.goalWrapper}>
          <div
            ref={goalCardReference}
            className={styles.goalCard}
            onClick={() => setIsEditingGoal(true)}
          >
            <h2>Фінансова ціль</h2>

            {isEditingGoal ? (
              <div className={styles.goalEditForm}>
                <input
                  className={styles.input}
                  value={goal}
                  placeholder="Назва цілі"
                  onChange={(e) => setGoal(e.target.value)}
                />

                <input
                  className={styles.input}
                  value={targetAmount}
                  placeholder="Цільова сума"
                  onChange={(e) => setTargetAmount(e.target.value)}
                />

                <input
                  className={styles.input}
                  placeholder="Накопичено"
                  onChange={(e) =>
                    setSavedAmount(Number(e.target.value))
                  }
                />

                <input
                  className={styles.input}
                  value={goalAutoAdd}
                  placeholder="Авто-додавання"
                  onChange={(e) => setGoalAutoAdd(e.target.value)}
                />
              </div>
            ) : (goal ? (
              <>
                <p className={styles.goalText}>{goal}</p>

                {/* PROGRESS BAR */}
                <div className={styles.progressBar}>
                  <div
                    className={styles.progress}
                    style={{
                      width:
                        targetAmount > 0
                          ? `${Math.min(
                              (savedAmount / targetAmount) * 100,
                              100
                            )}%`
                          : '0%',
                    }}
                  />
                </div>

                {/* VALUE + PERCENT */}
                <span>
                  ₴{savedAmount} / ₴{targetAmount}
                  {' '}
                  <b>
                    (
                    {targetAmount > 0
                      ? Math.round((savedAmount / targetAmount) * 100)
                      : 0}
                    %)
                  </b>{' '}
                </span>
              </>
            ) : (
              <p className={styles.emptyText}>
                У вас ще немає фінансової цілі
              </p>
            ))}
          </div>
        </div>

    </div>
  );
};

export default Dashboard;