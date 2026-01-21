import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Box,
  Typography,
} from '@mui/material';
import {
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as CheckIcon,
} from '@mui/icons-material';

/**
 * Modal de confirmación con MUI
 * @param {boolean} isOpen - Controla la visibilidad del modal
 * @param {function} onClose - Función para cerrar el modal
 * @param {function} onConfirm - Función al confirmar la acción
 * @param {string} title - Título del modal
 * @param {string} message - Mensaje descriptivo
 * @param {string} confirmText - Texto del botón de confirmar (default: "Confirmar")
 * @param {string} cancelText - Texto del botón de cancelar (default: "Cancelar")
 * @param {string} variant - Tipo de variante: 'danger', 'warning', 'info', 'success' (default: 'info')
 */
const ConfirmModalMUI = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'info',
}) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const iconConfig = {
    danger: { Icon: ErrorIcon, color: 'error.main' },
    warning: { Icon: WarningIcon, color: 'warning.main' },
    info: { Icon: InfoIcon, color: 'info.main' },
    success: { Icon: CheckIcon, color: 'success.main' },
  };

  const { Icon, color } = iconConfig[variant] || iconConfig.info;

  const buttonColorMap = {
    danger: 'error',
    warning: 'warning',
    info: 'info',
    success: 'success',
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle id="confirm-dialog-title" sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Icon sx={{ color, fontSize: 28 }} />
          <Typography variant="h6" component="span" fontWeight={600}>
            {title}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <DialogContentText id="confirm-dialog-description">
          {message}
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="outlined" color="inherit">
          {cancelText}
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color={buttonColorMap[variant]}
          autoFocus
        >
          {confirmText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmModalMUI;
