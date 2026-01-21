import styles from '../styles/Button.module.css';

/**
 * Componente Button reutilizable con variantes y accesibilidad
 * @param {string} variant - Tipo de botón: 'primary', 'secondary', 'outline', 'danger'
 * @param {string} size - Tamaño: 'small', 'medium', 'large'
 * @param {boolean} disabled - Estado deshabilitado
 * @param {boolean} loading - Estado de carga
 * @param {string} type - Tipo HTML del botón
 * @param {function} onClick - Manejador de click
 * @param {string} ariaLabel - Etiqueta ARIA para accesibilidad
 * @param {ReactNode} children - Contenido del botón
 * @param {string} className - Clases adicionales
 */
const Button = ({ 
  variant = 'primary', 
  size = 'medium',
  disabled = false,
  loading = false,
  type = 'button',
  onClick,
  ariaLabel,
  children,
  className = '',
  ...props 
}) => {
  const variantClass = styles[`btn${variant.charAt(0).toUpperCase() + variant.slice(1)}`];
  const sizeClass = styles[`btn${size.charAt(0).toUpperCase() + size.slice(1)}`];
  const loadingClass = loading ? styles.btnLoading : '';
  
  const combinedClassName = `${styles.btnComponent} ${variantClass} ${sizeClass} ${loadingClass} ${className}`.trim();

  return (
    <button
      type={type}
      className={combinedClassName}
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      aria-busy={loading}
      {...props}
    >
      {loading && <span className={styles.btnSpinner} aria-hidden="true"></span>}
      <span className={loading ? styles.btnContentLoading : ''}>{children}</span>
    </button>
  );
};

export default Button;
