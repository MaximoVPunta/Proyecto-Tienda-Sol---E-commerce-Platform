// context/ThemeContext.js - Context para manejar el tema claro/oscuro
import { createContext, useState, useEffect, useMemo } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState('light');

  // Cargar preferencia guardada al iniciar
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('themeMode');
      if (savedMode === 'dark' || savedMode === 'light') {
        setMode(savedMode);
      } else {
        // Detectar preferencia del sistema
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setMode(prefersDark ? 'dark' : 'light');
      }
    }
  }, []);

  // Guardar preferencia cuando cambia
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('themeMode', mode);
    }
  }, [mode]);

  const toggleTheme = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: mode === 'light' ? '#fa7e51ff' : '#FF8A65',
            light: mode === 'light' ? '#FFA07A' : '#FFAB91',
            dark: mode === 'light' ? '#D84315' : '#E64A19',
            contrastText: '#FFFFFF',
            pale: mode === 'light' ? '#FFF4F0' : '#1A1A1A',
          },
          secondary: {
            main: mode === 'light' ? '#F5F5F5' : '#1E1E1E',
            light: mode === 'light' ? '#FAFAFA' : '#2A2A2A',
            dark: mode === 'light' ? '#E0E0E0' : '#121212',
            contrastText: mode === 'light' ? '#151b22ff' : '#E0E0E0',
            accent: mode === 'light' ? '#FFE5DC' : '#2A1A15',
          },
          success: {
            main: mode === 'light' ? '#4CAF50' : '#66BB6A',
            light: mode === 'light' ? '#81C784' : '#81C784',
            dark: mode === 'light' ? '#388E3C' : '#2E7D32',
          },
          warning: {
            main: mode === 'light' ? '#FFA726' : '#FFB74D',
            light: mode === 'light' ? '#FFB74D' : '#FFCC80',
            dark: mode === 'light' ? '#F57C00' : '#F57C00',
          },
          error: {
            main: mode === 'light' ? '#EF5350' : '#EF5350',
            light: mode === 'light' ? '#E57373' : '#E57373',
            dark: mode === 'light' ? '#C62828' : '#C62828',
          },
          info: {
            main: mode === 'light' ? '#42A5F5' : '#42A5F5',
            light: mode === 'light' ? '#64B5F6' : '#64B5F6',
            dark: mode === 'light' ? '#1976D2' : '#1565C0',
          },
          background: {
            default: mode === 'light' ? '#FFFFFF' : '#0A0A0A',
            paper: mode === 'light' ? '#FFFFFF' : '#121212',
            light: mode === 'light' ? '#FAFAFA' : '#1A1A1A',
          },
          text: {
            primary: mode === 'light' ? '#2C3E50' : '#E0E0E0',
            secondary: mode === 'light' ? '#757575' : '#B0B0B0',
            disabled: mode === 'light' ? '#BDBDBD' : '#666666',
          },
          divider: mode === 'light' ? '#E0E0E0' : '#2A2A2A',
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
            letterSpacing: '-0.03em',
          },
          h2: {
            fontSize: '2.25rem',
            fontWeight: 700,
            lineHeight: 1.25,
            letterSpacing: '-0.02em',
          },
          h3: {
            fontSize: '1.875rem',
            fontWeight: 600,
            lineHeight: 1.3,
            letterSpacing: '-0.01em',
          },
          h4: {
            fontSize: '1.5rem',
            fontWeight: 600,
            lineHeight: 1.4,
          },
          h5: {
            fontSize: '1.25rem',
            fontWeight: 600,
            lineHeight: 1.5,
          },
          h6: {
            fontSize: '1.0625rem',
            fontWeight: 600,
            lineHeight: 1.6,
          },
          body1: {
            fontSize: '1rem',
            lineHeight: 1.7,
          },
          body2: {
            fontSize: '0.875rem',
            lineHeight: 1.6,
          },
          button: {
            textTransform: 'none',
            fontWeight: 600,
            letterSpacing: '0.01em',
          },
          caption: {
            fontSize: '0.75rem',
            lineHeight: 1.5,
          },
        },
        shape: {
          borderRadius: 16,
        },
        spacing: 8,
        shadows:
          mode === 'light'
            ? [
                'none',
                '0 2px 4px rgba(0,0,0,0.04)',
                '0 2px 8px rgba(0,0,0,0.06)',
                '0 4px 12px rgba(0,0,0,0.08)',
                '0 6px 16px rgba(0,0,0,0.1)',
                '0 8px 24px rgba(0,0,0,0.12)',
                '0 12px 32px rgba(0,0,0,0.14)',
                '0 16px 40px rgba(0,0,0,0.16)',
                '0 20px 48px rgba(0,0,0,0.18)',
                '0 24px 56px rgba(0,0,0,0.2)',
                ...Array(15).fill('0 24px 56px rgba(0,0,0,0.2)'),
              ]
            : [
                'none',
                '0 2px 4px rgba(0,0,0,0.4)',
                '0 2px 8px rgba(0,0,0,0.5)',
                '0 4px 12px rgba(0,0,0,0.6)',
                '0 6px 16px rgba(0,0,0,0.7)',
                '0 8px 24px rgba(0,0,0,0.8)',
                '0 12px 32px rgba(0,0,0,0.85)',
                '0 16px 40px rgba(0,0,0,0.9)',
                '0 20px 48px rgba(0,0,0,0.92)',
                '0 24px 56px rgba(0,0,0,0.95)',
                ...Array(15).fill('0 24px 56px rgba(0,0,0,0.95)'),
              ],
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 12,
                padding: '12px 28px',
                fontSize: '0.9375rem',
                fontWeight: 600,
                boxShadow: 'none',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                textTransform: 'none',
                letterSpacing: '0.01em',
                '&:hover': {
                  boxShadow: mode === 'light' ? '0 4px 12px rgba(0,0,0,0.15)' : '0 4px 12px rgba(0,0,0,0.6)',
                  transform: 'translateY(-2px)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              },
              contained: {
                '&:hover': {
                  boxShadow: mode === 'light' ? '0 6px 16px rgba(0,0,0,0.2)' : '0 6px 16px rgba(0,0,0,0.7)',
                },
              },
              containedPrimary: {
                backgroundColor: mode === 'light' ? '#FF6B35' : '#FF8A65',
                color: '#FFFFFF',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: mode === 'light' ? '#D84315' : '#FF7043',
                },
              },
              outlined: {
                borderColor: mode === 'light' ? '#E0E0E0' : '#424242',
                borderWidth: '1.5px',
                '&:hover': {
                  borderColor: mode === 'light' ? '#FF6B35' : '#FF8A65',
                  backgroundColor: mode === 'light' ? '#FFF4F0' : '#1A1A1A',
                  borderWidth: '1.5px',
                },
              },
              text: {
                '&:hover': {
                  backgroundColor: mode === 'light' ? '#FFF4F0' : '#1A1A1A',
                },
              },
            },
          },
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 20,
                boxShadow: mode === 'light' ? '0 2px 8px rgba(0,0,0,0.06)' : '0 2px 8px rgba(0,0,0,0.5)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                border: 'none',
                overflow: 'hidden',
                backgroundColor: mode === 'light' ? '#FFFFFF' : '#121212',
                '&:hover': {
                  boxShadow: mode === 'light' ? '0 8px 24px rgba(0,0,0,0.12)' : '0 8px 24px rgba(0,0,0,0.7)',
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
                  backgroundColor: mode === 'light' ? '#FAFAFA' : '#1A1A1A',
                  '& fieldset': {
                    borderColor: mode === 'light' ? '#E0E0E0' : '#424242',
                    borderWidth: '1.5px',
                    transition: 'all 0.3s',
                  },
                  '&:hover fieldset': {
                    borderColor: mode === 'light' ? '#BDBDBD' : '#616161',
                  },
                  '&.Mui-focused': {
                    backgroundColor: mode === 'light' ? '#FFFFFF' : '#121212',
                    '& fieldset': {
                      borderColor: mode === 'light' ? '#FF6B35' : '#FF8A65',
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
                backgroundColor: mode === 'light' ? '#4CAF50' : '#66BB6A',
                color: '#fff',
              },
              colorWarning: {
                backgroundColor: mode === 'light' ? '#FFA726' : '#FFB74D',
                color: '#fff',
              },
              colorError: {
                backgroundColor: mode === 'light' ? '#EF5350' : '#EF5350',
                color: '#fff',
              },
              outlined: {
                borderWidth: '1.5px',
                borderColor: mode === 'light' ? '#E0E0E0' : '#424242',
                '&:hover': {
                  backgroundColor: mode === 'light' ? '#F5F5F5' : '#1A1A1A',
                },
              },
            },
          },
          MuiPaper: {
            styleOverrides: {
              root: {
                borderRadius: 16,
                backgroundColor: mode === 'light' ? '#FFFFFF' : '#121212',
              },
              elevation1: {
                boxShadow: mode === 'light' ? '0 2px 8px rgba(0,0,0,0.06)' : '0 2px 8px rgba(0,0,0,0.5)',
              },
              elevation2: {
                boxShadow: mode === 'light' ? '0 4px 12px rgba(0,0,0,0.08)' : '0 4px 12px rgba(0,0,0,0.6)',
              },
            },
          },
          MuiAppBar: {
            styleOverrides: {
              root: {
                borderRadius: 0,
                boxShadow: mode === 'light' ? '0 2px 12px rgba(0,0,0,0.08)' : '0 2px 12px rgba(0,0,0,0.6)',
                backgroundColor: mode === 'light' ? '#FFFFFF' : '#121212',
              },
            },
          },
          MuiAccordion: {
            styleOverrides: {
              root: {
                borderRadius: 12,
                backgroundColor: mode === 'light' ? '#FFFFFF' : '#121212',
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
                  backgroundColor: mode === 'light' ? '#FFF4F0' : '#1A1A1A',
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
          MuiTooltip: {
            styleOverrides: {
              tooltip: {
                backgroundColor: mode === 'light' ? '#2C3E50' : '#E0E0E0',
                color: mode === 'light' ? '#FFFFFF' : '#121212',
                fontSize: '0.875rem',
                borderRadius: 8,
                padding: '8px 12px',
              },
            },
          },
        },
      }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
