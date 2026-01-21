import { useLoading } from '../context/LoadingContext';
import styles from '../styles/LoadingSpinner.module.css';

const LoadingSpinner = () => {
  const { loading, loadingMessage } = useLoading();

  if (!loading) return null;

  return (
    <div 
      className={styles.loadingOverlay}
      role="alert" 
      aria-busy="true" 
      aria-live="assertive"
      aria-label={loadingMessage}
    >
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} aria-hidden="true"></div>
        <p className={styles.loadingMessage}>{loadingMessage}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
