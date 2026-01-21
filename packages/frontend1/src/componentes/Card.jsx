import styles from '../styles/Card.module.css';

/**
 * Componente Card reutilizable
 * @param {ReactNode} children - Contenido de la tarjeta
 * @param {string} variant - Variante: 'default', 'elevated', 'outlined'
 * @param {boolean} hoverable - Si tiene efecto hover
 * @param {function} onClick - Manejador de click
 * @param {string} className - Clases adicionales
 */
const Card = ({ 
  children, 
  variant = 'default',
  hoverable = false,
  onClick,
  className = '',
  ariaLabel,
  ...props 
}) => {
  const variantClass = styles[`card${variant.charAt(0).toUpperCase() + variant.slice(1)}`];
  const hoverClass = hoverable ? styles.cardHoverable : '';
  const clickableClass = onClick ? styles.cardClickable : '';
  
  const combinedClassName = `${styles.cardComponent} ${variantClass} ${hoverClass} ${clickableClass} ${className}`.trim();

  return (
    <div
      className={combinedClassName}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick(e);
        }
      }}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
