// theme/theme.js
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#fa7e51ff', // Primary Orange - Color principal
      light: '#FFA07A', // Light Salmon - Más claro y suave
      dark: '#D84315', // Deep Orange - Más oscuro para hover
      contrastText: '#FFFFFF',
      pale: '#FFF4F0', // Pale Orange - Fondos muy suaves
    },
    secondary: {
      main: '#F5F5F5', // Gris muy claro - Secundario principal
      light: '#FAFAFA', // Casi blanco
      dark: '#E0E0E0', // Gris claro para bordes
      contrastText: '#151b22ff',
      accent: '#FFE5DC', // Naranja muy pálido para acentos
    },
    success: {
      main: '#4CAF50', // Success Green - Stock disponible
      light: '#81C784',
      dark: '#388E3C',
    },
    warning: {
      main: '#FFA726', // Warning Orange - Últimas unidades
      light: '#FFB74D',
      dark: '#F57C00',
    },
    error: {
      main: '#EF5350', // Error Red - Sin stock, eliminar
      light: '#E57373',
      dark: '#C62828',
    },
    info: {
      main: '#42A5F5',
      light: '#64B5F6',
      dark: '#1976D2',
    },
    grey: {
      50: '#FAFAFA',
      100: '#F5F5F5',
      200: '#EEEEEE',
      300: '#E0E0E0',
      400: '#BDBDBD',
      500: '#9E9E9E',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#212121',
    },
    background: {
      default: '#FFFFFF', // Fondo blanco limpio
      paper: '#FFFFFF',
      light: '#FAFAFA', // Gris muy claro para secciones
    },
    text: {
      primary: '#2C3E50', // Azul oscuro para textos principales
      secondary: '#757575', // Gris medio para textos secundarios
      disabled: '#BDBDBD',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h1: {
      fontSize: '2.75rem',
      fontWeight: 700,
      lineHeight: 1.2,
      color: '#2C3E50',
      letterSpacing: '-0.03em',
    },
    h2: {
      fontSize: '2.25rem',
      fontWeight: 700,
      lineHeight: 1.25,
      color: '#2C3E50',
      letterSpacing: '-0.02em',
    },
    h3: {
      fontSize: '1.875rem',
      fontWeight: 600,
      lineHeight: 1.3,
      color: '#2C3E50',
      letterSpacing: '-0.01em',
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#2C3E50',
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.5,
      color: '#2C3E50',
    },
    h6: {
      fontSize: '1.0625rem',
      fontWeight: 600,
      lineHeight: 1.6,
      color: '#2C3E50',
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.7,
      color: '#2C3E50',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.6,
      color: '#757575',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '0.01em',
    },
    caption: {
      fontSize: '0.75rem',
      lineHeight: 1.5,
      color: '#9E9E9E',
    },
  },
  shape: {
    borderRadius: 16, // Bordes redondeados
  },
  spacing: 8, // Base spacing unit (1 = 8px) - Espaciado Consistente
  shadows: [
    'none',
    '0 2px 4px rgba(0,0,0,0.04)', // Sombras suaves
    '0 2px 8px rgba(0,0,0,0.06)',
    '0 4px 12px rgba(0,0,0,0.08)',
    '0 6px 16px rgba(0,0,0,0.1)',
    '0 8px 24px rgba(0,0,0,0.12)',
    '0 12px 32px rgba(0,0,0,0.14)',
    '0 16px 40px rgba(0,0,0,0.16)',
    '0 20px 48px rgba(0,0,0,0.18)',
    '0 24px 56px rgba(0,0,0,0.2)',
    ...Array(15).fill('0 24px 56px rgba(0,0,0,0.2)'),
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12, // Bordes redondeados
          padding: '12px 28px',
          fontSize: '0.9375rem',
          fontWeight: 600,
          boxShadow: 'none',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          textTransform: 'none',
          letterSpacing: '0.01em',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            transform: 'translateY(-2px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
          },
        },
        containedPrimary: {
          backgroundColor: '#FF6B35',
          color: '#FFFFFF',
          fontWeight: 600,
          '&:hover': {
            backgroundColor: '#D84315',
          },
        },
        outlined: {
          borderColor: '#E0E0E0',
          borderWidth: '1.5px',
          '&:hover': {
            borderColor: '#FF6B35',
            backgroundColor: '#FFF4F0',
            borderWidth: '1.5px',
          },
        },
        text: {
          '&:hover': {
            backgroundColor: '#FFF4F0',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20, // Muy redondeado
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          border: 'none',
          overflow: 'hidden',
          '&:hover': {
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            transform: 'translateY(-4px)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.3s',
            backgroundColor: '#FAFAFA',
            '& fieldset': {
              borderColor: '#E0E0E0',
              borderWidth: '1.5px',
              transition: 'all 0.3s',
            },
            '&:hover fieldset': {
              borderColor: '#BDBDBD',
            },
            '&.Mui-focused': {
              backgroundColor: '#FFFFFF',
              '& fieldset': {
                borderColor: '#FF6B35',
                borderWidth: '2px',
              },
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          fontSize: '0.8125rem',
          height: 28,
        },
        colorSuccess: {
          backgroundColor: '#4CAF50',
          color: '#fff',
        },
        colorWarning: {
          backgroundColor: '#FFA726',
          color: '#fff',
        },
        colorError: {
          backgroundColor: '#EF5350',
          color: '#fff',
        },
        outlined: {
          borderWidth: '1.5px',
          borderColor: '#E0E0E0',
          '&:hover': {
            backgroundColor: '#F5F5F5',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
        },
        elevation1: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        },
        elevation2: {
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          backgroundColor: '#FFFFFF',
          color: '#2C3E50',
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '&:before': {
            display: 'none',
          },
          marginBottom: 16,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          transition: 'all 0.2s',
          '&:hover': {
            backgroundColor: '#FFF4F0',
            transform: 'scale(1.05)',
          },
        },
      },
    },
    MuiButtonGroup: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: 'none',
        },
      },
    },
  },
});

export default theme;
