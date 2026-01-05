import styles from '../styles/Logo.module.css';

const Logo = () => {
  return (
    <div className={styles.logo}>
      <span className={styles.letter}>M</span>
      <span className={styles.rest}>obiloitte</span>
    </div>
  );
};

export default Logo;