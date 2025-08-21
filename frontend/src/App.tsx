import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import theme from './theme';
import { AuthProvider } from './context/AuthContext';
import { ErrorProvider } from './context/ErrorContext';
import MainLayout from './layouts/MainLayout';
import AppRoutes from './routes';
import ErrorBoundary from './components/ErrorBoundary';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
        },
    },
});

function App() {
    console.log('App component rendering');
    
    return (
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider theme={theme}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <CssBaseline />
                        <BrowserRouter future={{ 
                            v7_startTransition: true,
                            v7_relativeSplatPath: true 
                        }}>
                            <ErrorProvider>
                                <AuthProvider>
                                    <MainLayout>
                                        <AppRoutes />
                                    </MainLayout>
                                </AuthProvider>
                            </ErrorProvider>
                        </BrowserRouter>
                    </LocalizationProvider>
                </ThemeProvider>
            </QueryClientProvider>
        </ErrorBoundary>
    );
}

export default App;