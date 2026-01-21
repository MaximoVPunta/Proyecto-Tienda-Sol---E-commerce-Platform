import Modal from './Modal';
import Button from './Button';
import styles from '../styles/ConfirmModal.module.css';

/**
 * Modal de confirmación reutilizable
 * @param {boolean} isOpen - Estado del modal
 * @param {function} onClose - Función para cerrar
 * @param {function} onConfirm - Función al confirmar
 * @param {string} title - Título del modal
 * @param {string} message - Mensaje de confirmación
 * @param {string} confirmText - Texto del botón confirmar
 * @param {string} cancelText - Texto del botón cancelar
 * @param {string} variant - Variante: 'danger', 'warning', 'info'
 */
const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = '¿Estás seguro?',
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'warning'
}) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const getIcon = () => {
    switch (variant) {
      case 'danger':
        return '⚠️';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '❓';
    }
  };

  const variantClass = styles[`confirmModal${variant.charAt(0).toUpperCase() + variant.slice(1)}`];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="small"
      footer={
        <div className={styles.confirmModalActions}>
          <Button 
            variant="secondary" 
            onClick={onClose}
            ariaLabel={cancelText}
          >
            {cancelText}
          </Button>
          <Button 
            variant={variant === 'danger' ? 'danger' : 'primary'}
            onClick={handleConfirm}
            ariaLabel={confirmText}
          >
            {confirmText}
          </Button>
        </div>
      }
    >
      <div className={`${styles.confirmModalContent} ${variantClass}`}>
        <div className={styles.confirmModalIcon} aria-hidden="true">
          {getIcon()}
        </div>
        <p className={styles.confirmModalMessage}>{message}</p>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
