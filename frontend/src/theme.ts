import { createTheme, responsiveFontSizes } from '@mui/material/styles';

// Create a dark-first theme instance
let theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#3B82F6', // Cool blue as specified
      light: '#60A5FA',
      dark: '#2563EB',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#8B5CF6', // Purple accent
      light: '#A78BFA',
      dark: '#7C3AED',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#EF4444',
      light: '#F87171',
      dark: '#DC2626',
    },
    warning: {
      main: '#F59E0B',
      light: '#FBBF24',
      dark: '#D97706',
    },
    success: {
      main: '#10B981',
      light: '#34D399',
      dark: '#059669',
    },
    background: {
      default: '#121212', // Main background as specified
      paper: '#1E1E1E', // Cards, sidebars, modals as specified
    },
    text: {
      primary: '#E5E5E5', // Body text as specified
      secondary: '#A1A1A1', // Secondary info, captions as specified
    },
    divider: '#2D2D2D',
    action: {
      active: '#FFFFFF',
      hover: 'rgba(255, 255, 255, 0.08)',
      selected: 'rgba(255, 255, 255, 0.16)',
      disabled: 'rgba(255, 255, 255, 0.3)',
      disabledBackground: 'rgba(255, 255, 255, 0.12)',
    },
  },
  typography: {
    fontFamily: [
      'Inter',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h1: {
      fontSize: '36px',
      fontWeight: 700,
      lineHeight: 1.2,
      color: '#FFFFFF', // Higher emphasis for headers
    },
    h2: {
      fontSize: '24px',
      fontWeight: 600,
      lineHeight: 1.3,
      color: '#FFFFFF',
    },
    h3: {
      fontSize: '18px',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#FFFFFF',
    },
    h4: {
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#FFFFFF',
    },
    h5: {
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#FFFFFF',
    },
    h6: {
      fontSize: '12px',
      fontWeight: 600,
      lineHeight: 1.4,
      color: '#FFFFFF',
    },
    body1: {
      fontSize: '16px',
      lineHeight: 1.5,
      color: '#E5E5E5',
    },
    body2: {
      fontSize: '14px',
      lineHeight: 1.5,
      color: '#E5E5E5',
    },
    caption: {
      fontSize: '14px',
      lineHeight: 1.4,
      color: '#A1A1A1',
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
      fontSize: '14px',
    },
    overline: {
      fontSize: '12px',
      fontWeight: 500,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      color: '#A1A1A1',
    },
  },
  spacing: 8, // Base unit: 8px as specified
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
          padding: '8px 16px',
          '&:hover': {
            boxShadow: '0px 4px 8px rgba(59, 130, 246, 0.3)',
          },
        },
        contained: {
          boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
          '&:hover': {
            boxShadow: '0px 4px 8px rgba(59, 130, 246, 0.4)',
          },
        },
        outlined: {
          borderWidth: '1px',
          '&:hover': {
            borderWidth: '1px',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.3)',
          backgroundColor: '#1E1E1E',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#1E1E1E',
        },
        rounded: {
          borderRadius: 12,
        },
        elevation1: {
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.3)',
        },
        elevation2: {
          boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.4)',
        },
        elevation3: {
          boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.5)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#1E1E1E',
          boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.3)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1E1E1E',
          borderRight: '1px solid #2D2D2D',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '16px',
          borderBottom: '1px solid #2D2D2D',
        },
        head: {
          fontWeight: 600,
          backgroundColor: '#2A2A2A',
          color: '#FFFFFF',
        },
        body: {
          color: '#E5E5E5',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child td, &:last-child th': {
            border: 0,
          },
          '&:hover': {
            backgroundColor: 'rgba(59, 130, 246, 0.08)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundColor: '#2A2A2A',
          color: '#E5E5E5',
        },
        colorPrimary: {
          backgroundColor: '#3B82F6',
          color: '#FFFFFF',
        },
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '&.Mui-selected': {
            backgroundColor: 'rgba(59, 130, 246, 0.16)',
            '&:hover': {
              backgroundColor: 'rgba(59, 130, 246, 0.24)',
            },
          },
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
          },
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          backgroundColor: '#3B82F6',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            backgroundColor: '#2A2A2A',
            '& fieldset': {
              borderColor: '#2D2D2D',
            },
            '&:hover fieldset': {
              borderColor: '#3B82F6',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#3B82F6',
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          backgroundColor: '#2A2A2A',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1E1E1E',
          border: '1px solid #2D2D2D',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1E1E1E',
          border: '1px solid #2D2D2D',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#2A2A2A',
          color: '#E5E5E5',
          fontSize: '12px',
        },
        arrow: {
          color: '#2A2A2A',
        },
      },
    },
  },
});

// Apply responsive font sizes
theme = responsiveFontSizes(theme);

export default theme;