import React, { useEffect, useState } from 'react';

import styles from './Background.module.css';

const Background = () => {
  const [starPositions, setStarPositions] = useState([]);

  useEffect(() => {
    const stored = sessionStorage.getItem('starPositions');

    if (stored) {
      setStarPositions(JSON.parse(stored));
    } else {
      const stars = Array.from({ length: 100 }).map(() => ({
        x: Math.random(),
        y: Math.random(),
      }));

      sessionStorage.setItem('starPositions', JSON.stringify(stars));
      setStarPositions(stars);
    }
  }, []);

  return (
    <div className={styles.stars}>
      {starPositions.map((pos, index) => (
        <span
          key={index}
          className={styles.star}
          style={{ '--x': pos.x, '--y': pos.y }}
        />
      ))}
    </div>
  );
};

export default Background;