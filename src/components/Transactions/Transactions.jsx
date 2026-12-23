import React, { useState } from 'react';

import { useAppState } from '../../Context/AppStateContext';
import styles from './Transactions.module.css';

const categories = [
  'Їжа',
  'Транспорт',
  'Розваги',
  'Комунальні',
  'Покупки',
  'Здоровʼя',
  'Навчання',
  'Інше',
];

const Transactions = () => {
  const { transactions, setTransactions } = useAppState();

  const [showForm, setShowForm] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const today = new Date().toISOString().split('T')[0];

  const [type, setType] = useState('Витрата');
  const [category, setCategory] = useState('Їжа');
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState('');
  const [date, setDate] = useState(today);

  const [filterCategory, setFilterCategory] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const resetForm = () => {
    setType('Витрата');
    setCategory('Їжа');
    setAmount('');
    setAmountError('');
    setDate(today);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = () => {
    const value = Number(amount);

    if (amount === '' || !Number.isFinite(value) || value <= 0) {
      setAmountError('Введіть коректну суму більше 0');
      return;
    }

    setAmountError('');

    if (editingId) {
      setTransactions((previous) =>
        previous.map((t) =>
          t.id === editingId
            ? { ...t, type, category, amount: value, date }
            : t
        )
      );
    } else {
      const newTransaction = {
        id: Date.now(),
        type,
        category,
        amount: value,
        date,
      };

      setTransactions((previous) => [newTransaction, ...previous]);
    }

    resetForm();
  };

  const handleAmountChange = (event) => {
    setAmount(event.target.value);
    setAmountError('');
  };

  // DELETE
  const handleDelete = (id) => {
    setTransactions((previous) =>
      previous.filter((t) => t.id !== id)
    );
  };

  // EDIT
  const handleEdit = (t) => {
    setEditingId(t.id);
    setType(t.type);
    setCategory(t.category);
    setAmount(String(t.amount));
    setAmountError('');
    setDate(t.date);
    setShowForm(true);
  };

  // FILTERS
  const filteredTransactions = transactions.filter((t) => {
    const txDate = new Date(t.date).getTime();

    const from = fromDate ? new Date(fromDate).getTime() : null;
    const to = toDate ? new Date(toDate).getTime() : null;

    const matchCategory = filterCategory
      ? t.category === filterCategory
      : true;

    const matchFrom = from ? txDate >= from : true;
    const matchTo = to ? txDate <= to : true;

    return matchCategory && matchFrom && matchTo;
  });

  const handleResetFilters = () => {
    setFilterCategory('');
    setFromDate('');
    setToDate('');
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Транзакції</h1>

      {/* BUTTONS */}
      <div className={styles.buttonRow}>
        <button
          className={styles.createBtn}
          onClick={() => setShowForm((p) => !p)}
        >
          {showForm ? 'Закрити' : 'Створити транзакцію'}
        </button>

        <button
          className={styles.createBtn}
          onClick={() => setShowFilters((p) => !p)}
        >
          Фільтри
        </button>

        <button
          className={styles.createBtn}
          onClick={handleResetFilters}
        >
          Скинути
        </button>
      </div>

      {/* FORM */}
      {showForm && (
        <div className={styles.form}>
          <select
            className={styles.input}
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option>Витрата</option>
            <option>Дохід</option>
          </select>

          <select
            className={styles.input}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <input
            className={styles.input}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Сума"
            value={amount}
            onChange={handleAmountChange}
          />

          {amountError && (
            <p className={styles.errorText} role="alert">
              {amountError}
            </p>
          )}

          <input
            className={styles.input}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <button className={styles.addBtn} onClick={handleSubmit}>
            {editingId ? 'Оновити' : 'Додати'}
          </button>
        </div>
      )}

      {/* FILTERS PANEL */}
      {showFilters && (
        <div className={styles.form}>
          <select
            className={styles.input}
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">Всі категорії</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            className={styles.input}
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />

          <input
            className={styles.input}
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />

          <button
            className={styles.addBtn}
            onClick={handleResetFilters}
          >
            Скинути фільтри
          </button>
        </div>
      )}

      {/* TABLE */}
      {filteredTransactions.length === 0 ? (
        <p className={styles.emptyText}>
          У вас ще немає транзакцій
        </p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Тип</th>
              <th>Категорія</th>
              <th>Сума</th>
              <th>Дата</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.map((item) => (
              <tr
                key={item.id}
                onClick={() => handleEdit(item)}
              >
                <td>{item.type}</td>
                <td>{item.category}</td>
                <td
                  style={{
                    color:
                      item.type === 'Витрата'
                        ? '#ff6b6b'
                        : '#7dff7d',
                  }}
                >
                  {item.type === 'Витрата' ? '-' : '+'}₴
                  {item.amount}
                </td>
                <td>{item.date}</td>

                <td>
                  <button
                    className={styles.deleteBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                  >
                    Видалити
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Transactions;