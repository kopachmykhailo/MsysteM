import React, { useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';

import { registerUser } from '../../services/auth';
import styles from './Register.module.css';

const Register = () => {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (pass !== pass2) {
      setError('Паролі не співпадають');
      return;
    }

    try {
      await registerUser(email, pass);
      navigate('/');
    } catch (error_) {
      setError(error_.message);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Реєстрація</h1>

        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Електронна пошта"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Пароль"
            className={styles.input}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />

          <input
            type="password"
            placeholder="Повторіть пароль"
            className={styles.input}
            value={pass2}
            onChange={(e) => setPass2(e.target.value)}
          />

          {error && <p style={{ color: 'red' }}>{error}</p>}

          <button type="submit" className={styles.button}>
            Зареєструватися
          </button>
        </form>

        <p className={styles.bottomText}>
          Уже є акаунт? <Link to="/login">Увійти</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;