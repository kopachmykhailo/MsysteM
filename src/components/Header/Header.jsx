import { onAuthStateChanged } from 'firebase/auth';
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { auth } from '../../firebase';
import { logoutUser } from '../../services/auth';
import styles from './Header.module.css';

const Header = () => {
  const navigate = useNavigate();

  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });

    return () => unsub();
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    navigate('/login');
  };

  return (
    <header className={styles.header}>
      <div className={styles.navAll}>

        <Link to="/" className={styles.logo}>
          MsysteM
        </Link>

        <ul className={styles.navList}>

          <li>
            <Link to="/transactions" className={styles.navItem}>
              Транзакції
            </Link>
          </li>

          <li>
            <Link to="/analytics" className={styles.navItem}>
              Аналітика
            </Link>
          </li>

          <li>
            <Link to="/notes" className={styles.navItem}>
              Нотатки
            </Link>
          </li>

          {user ? (
            <li>
              <button
                onClick={handleLogout}
                className={styles.navItem}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Вийти
              </button>
            </li>
          ) : (
            <li>
              <Link to="/login" className={styles.navItem}>
                Вхід
              </Link>
            </li>
          )}

        </ul>
      </div>
    </header>
  );
};

export default Header;