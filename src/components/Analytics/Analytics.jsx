import React from 'react';

import { useAppState } from '../../Context/AppStateContext';
import styles from './Analytics.module.css';

const Analytics = () => {
  const {
    goal,
    targetAmount,
    savedAmount,
    plannedIncome,
    goalAutoAdd,
    manualBalance,
    transactions,
  } = useAppState();

  const parsedTarget = Number(targetAmount) || 0;
  const parsedSaved = Number(savedAmount) || 0;

  const plannedIncomeNumber =
    Number(plannedIncome) || 0;

  const goalAutoAddNumber =
    Number(goalAutoAdd) || 0;

  const safeManualBalance =
    manualBalance === '' ||
    manualBalance === null
      ? 0
      : Number(manualBalance);

  const incomeTx = transactions
    .filter((t) => t.type === 'Дохід')
    .reduce((s, t) => s + Number(t.amount), 0);

  const expenseTx = transactions
    .filter((t) => t.type === 'Витрата')
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalBalance =
    safeManualBalance +
    incomeTx -
    expenseTx;

  const monthlyIncome =
    plannedIncomeNumber + incomeTx;

  const monthlyExpenses =
    Array.from({ length: 12 }).fill(0);

  for (const t of transactions) {
    if (
      t.type !== 'Витрата' ||
      !t.date
    )
      continue;

    const month =
      new Date(t.date).getMonth();

    monthlyExpenses[month] +=
      Number(t.amount);
  }

  const activeMonths =
    monthlyExpenses.filter((v) => v > 0)
      .length || 1;

  const averageExpenses =
    monthlyExpenses.reduce(
      (a, b) => a + b,
      0
    ) / activeMonths;

  const monthlyNet =
    monthlyIncome -
    averageExpenses -
    goalAutoAddNumber;

  const forecast6 =
    totalBalance + monthlyNet * 6;

  const forecast12 =
    totalBalance + monthlyNet * 12;

  const monthsToGoal =
    goalAutoAddNumber > 0 &&
    parsedTarget > parsedSaved
      ? Math.ceil(
          (parsedTarget - parsedSaved) /
            goalAutoAddNumber
        )
      : null;

  // CHART
  const width = 700;
  const height = 260;
  const padding = 35;

  const maxExpense = Math.max(
    ...monthlyExpenses,
    1
  );

  const getX = (index) =>
    padding +
    (index * (width - padding * 2)) / 11;

  const getY = (v) =>
    height -
    padding -
    (v / maxExpense) *
      (height - padding * 2);

  const path = monthlyExpenses
    .map((v, index) => {
      const x = getX(index);
      const y = getY(v);

      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');

  const months = [
    'Січ',
    'Лют',
    'Бер',
    'Кві',
    'Тра',
    'Чер',
    'Лип',
    'Сер',
    'Вер',
    'Жов',
    'Лис',
    'Гру',
  ];

  const format = (v) =>
    Math.round(v);

  // FORECAST GRAPH
  const forecastMax = Math.max(
    totalBalance,
    forecast6,
    forecast12,
    1
  );

  const graphHeight = (v) =>
    (v / forecastMax) * 240;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        Аналітика
      </h1>

      {/* TOP CARDS */}
      <div className={styles.topCards}>
        <div className={styles.topCard}>
          <h3>Загальний баланс</h3>

          <p className={styles.balanceValue}>
            ₴{format(totalBalance)}
          </p>

          <span>
            Дохід/місяць: ₴
            {format(monthlyIncome)}
          </span>
        </div>

        <div className={styles.topCard}>
          <h3>Середні витрати</h3>

          <p className={styles.expenseValue}>
            -₴{format(averageExpenses)}
          </p>

          <span>
            В середньому за місяць
          </span>
        </div>

        <div className={styles.topCard}>
          <h3>Чистий дохід</h3>

          <p className={styles.netValue}>
            ₴{format(monthlyNet)}
          </p>

          <span>
            Після витрат і цілей
          </span>
        </div>
      </div>

      {/* FORECAST PANEL */}
      <div className={styles.forecastPanel}>
        <div className={styles.forecastHeader}>
          <h2>Фінансовий прогноз</h2>

          <p>
            Прогноз росту балансу
          </p>
        </div>

        <div className={styles.forecastContent}>
          {/* LEFT */}
          <div className={styles.forecastStats}>
            <div className={styles.forecastCard}>
              <span>
                Через 6 місяців
              </span>

              <h3>
                ₴{format(forecast6)}
              </h3>
            </div>

            <div className={styles.forecastCard}>
              <span>
                Через 1 рік
              </span>

              <h3>
                ₴{format(forecast12)}
              </h3>
            </div>
          </div>

          {/* GRAPH */}
          <div className={styles.forecastGraph}>
            <div
              className={styles.bar}
            >
              <div
                className={
                  styles.barFill
                }
                style={{
                  height: `${graphHeight(
                    totalBalance
                  )}px`,
                }}
              />

              <span>Зараз</span>
            </div>

            <div
              className={styles.bar}
            >
              <div
                className={
                  styles.barFill
                }
                style={{
                  height: `${graphHeight(
                    forecast6
                  )}px`,
                }}
              />

              <span>6 міс.</span>
            </div>

            <div
              className={styles.bar}
            >
              <div
                className={
                  styles.barFill
                }
                style={{
                  height: `${graphHeight(
                    forecast12
                  )}px`,
                }}
              />

              <span>1 рік</span>
            </div>
          </div>
        </div>
      </div>

      {/* CHART */}
      <div className={styles.chartContainer}>
        <h2>Витрати по місяцях</h2>

        <svg
          width="100%"
          viewBox={`0 0 ${width} ${height}`}
        >
          <path
            d={path}
            fill="none"
            stroke="#ef4444"
            strokeWidth="3"
          />

          {monthlyExpenses.map((v, index) => (
            <circle
              key={index}
              cx={getX(index)}
              cy={getY(v)}
              r="3"
              fill="#ef4444"
            />
          ))}

          {months.map((m, index) => (
            <text
              key={index}
              x={getX(index)}
              y={height - 10}
              fontSize="10"
              fill="rgba(255,255,255,0.6)"
              textAnchor="middle"
            >
              {m}
            </text>
          ))}
        </svg>

        <hr />

        <h2>Фінансова ціль</h2>

        <p className={styles.goalRow}>
          <b>Фінансова ціль:</b>

          <span className={styles.goalRight}>
            <span className={styles.goalSaved}>
              {parsedSaved}
            </span>

            <span className={styles.goalSlash}>
              /
            </span>

            <span className={styles.goalTarget}>
              {parsedTarget}
            </span>
          </span>
        </p>

        <p>
          <b>Час до цілі:</b>

          <span>
            {monthsToGoal
              ? `${monthsToGoal} міс.`
              : 'неможливо порахувати'}
          </span>
        </p>
      </div>
    </div>
  );
};

export default Analytics;