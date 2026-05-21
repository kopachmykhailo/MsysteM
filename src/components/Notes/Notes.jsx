import React, { useState } from 'react';

import { useAppState } from '../../Context/AppStateContext';
import styles from './Notes.module.css';

const Notes = () => {
  const { notes, setNotes, transactions } = useAppState();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [title, setTitle] = useState('');
  const [text, setText] = useState('');

  const [transactionId, setTransactionId] = useState('');

  const resetForm = () => {
    setTitle('');
    setText('');
    setTransactionId('');
    setEditingId(null);
    setShowForm(false);
  };

  const addOrUpdateNote = (e) => {
    e.preventDefault();

    if (!title.trim() || !text.trim()) return;

    const normalizedTxId =
      transactionId === '' ? null : Number(transactionId);

    if (editingId) {
      setNotes((previous) =>
        previous.map((n) =>
          n.id === editingId
            ? {
                ...n,
                title,
                text,
                transactionId: normalizedTxId,
              }
            : n
        )
      );
    } else {
      setNotes((previous) => [
        {
          id: Date.now(),
          title,
          text,
          transactionId: normalizedTxId,
        },
        ...previous,
      ]);
    }

    resetForm();
  };

  const handleDelete = (id) => {
    setNotes((previous) => previous.filter((n) => n.id !== id));
  };

  const handleEdit = (note) => {
    setTitle(note.title);
    setText(note.text);
    setTransactionId(note.transactionId ?? '');
    setEditingId(note.id);
    setShowForm(true);
  };

  const getTransaction = (id) => {
    if (!id) return null;

    return transactions?.find(
      (t) => String(t.id) === String(id)
    );
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Нотатки</h1>

      {notes.length === 0 && !showForm && (
        <p className={styles.empty}>У вас ще немає нотатків</p>
      )}

      <div className={styles.notesGrid}>
        {notes.map((note) => {
          const tx = getTransaction(note.transactionId);

          return (
            <div
              key={note.id}
              className={styles.note}
              onClick={() => handleEdit(note)}
            >
              <div className={styles.noteHeader}>
                <h2>{note.title}</h2>

                <button
                  className={styles.deleteBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(note.id);
                  }}
                >
                  Видалити
                </button>
              </div>

              <p>{note.text}</p>

              {tx && (
                <div
                  style={{
                    marginTop: 10,
                    fontSize: 12,
                    opacity: 0.75,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  <div>
                    {tx.type} • {tx.category}
                  </div>

                  <div>₴{tx.amount}</div>

                  <div>{tx.date}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!showForm && (
        <button
          className={styles.button}
          onClick={() => setShowForm(true)}
        >
          Додати нотатку
        </button>
      )}

      {showForm && (
        <form className={styles.form} onSubmit={addOrUpdateNote}>
          <input
            className={styles.input}
            placeholder="Заголовок"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            className={styles.textarea}
            placeholder="Текст"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <select
            className={styles.input}
            value={transactionId}
            onChange={(e) =>
              setTransactionId(
                e.target.value ? Number(e.target.value) : ''
              )
            }
          >
            <option value="">Без транзакції</option>

            {transactions?.map((t) => (
              <option key={t.id} value={t.id}>
                {t.type} • {t.category} • ₴{t.amount} • {t.date}
              </option>
            ))}
          </select>

          <div className={styles.actions}>
            <button type="submit" className={styles.saveBtn}>
              {editingId ? 'Оновити' : 'Зберегти'}
            </button>

            <button
              type="button"
              className={styles.cancelBtn}
              onClick={resetForm}
            >
              Скасувати
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default Notes;