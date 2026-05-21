import React, { useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';

import { loginUser } from '../../services/auth';
import styles from './Login.module.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      await loginUser(email, pass);
      navigate('/');
    } catch {
      setError('Невірний email або пароль');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Вхід</h1>

        <form className={styles.form} onSubmit={handleLogin}>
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

          {error && <p style={{ color: 'red' }}>{error}</p>}

          <button type="submit" className={styles.button}>
            Увійти
          </button>
        </form>

        <p className={styles.bottomText}>
          Ще немає акаунта? <Link to="/register">Зареєструватися</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;