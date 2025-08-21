import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Container,
    Paper,
    TextField,
    Typography,
    Alert,
    CircularProgress,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api';
import { useError } from '../../context/ErrorContext';

export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { showError } = useError();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
    });

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log('Form submission started');
        
        // Validate form data
        if (!formData.username || !formData.password) {
            console.log('Form validation failed: missing fields');
            setError('Please enter both username and password');
            return;
        }

        setError('');
        setIsLoading(true);
        console.log('Attempting login with username:', formData.username);

        try {
            // Make login request
            console.log('Making login request...');
            const response = await authApi.login(formData);
            const authResponse = response.data;
            
            console.log('Login response received:', {
                status: response.status,
                hasToken: !!authResponse.token,
                username: authResponse.username,
                role: authResponse.role
            });
            
            // Login and get full user data
            console.log('Setting up authentication with token');
            await login(authResponse.token);
            
            // Small delay to ensure state updates
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // Navigate to dashboard
            console.log('Login successful, navigating to dashboard');
            navigate('/dashboard', { replace: true });
        } catch (err: any) {
            console.error('Login error:', {
                message: err.message,
                status: err.response?.status,
                data: err.response?.data
            });
            
            if (err.isNetworkError) {
                showError('Cannot connect to the server. Please check your connection.');
                setError('Cannot connect to the server');
            } else if (err.response?.status === 401) {
                setError('Invalid username or password');
            } else if (err.response?.status === 403) {
                setError('Access denied. Please contact an administrator.');
            } else if (err.message.includes('deactivated')) {
                setError('Your account has been deactivated. Please contact an administrator.');
            } else if (err.message.includes('expired')) {
                setError('Your session has expired. Please log in again.');
            } else if (err.message === 'Invalid token') {
                setError('Authentication failed. Please try again.');
            } else {
                const errorMessage = err.response?.data?.message || 'Login failed. Please try again.';
                showError(errorMessage);
                setError(errorMessage);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        console.log('Input changed:', { name, value });
        setFormData(prev => {
            const newData = {
                ...prev,
                [name]: value
            };
            console.log('Updated form data:', newData);
            return newData;
        });
    };

    return (
        <Box 
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'background.default',
                backgroundImage: 'linear-gradient(to bottom right, rgba(0,100,255,0.05), rgba(0,200,255,0.1))',
                padding: 2
            }}
        >
            <Container maxWidth="sm">
                <Paper
                    elevation={4}
                    sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
                    }}
                >
                    <Box 
                        sx={{ 
                            p: { xs: 3, sm: 5 },
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                        }}
                    >
                        <Box 
                            sx={{ 
                                mb: 3, 
                                display: 'flex', 
                                flexDirection: 'column', 
                                alignItems: 'center' 
                            }}
                        >
                            <Typography 
                                component="h1" 
                                variant="h4" 
                                sx={{ 
                                    fontWeight: 'bold',
                                    color: 'primary.main',
                                    letterSpacing: '0.5px',
                                    mb: 1
                                }}
                            >
                                EPOCH
                            </Typography>
                            <Typography 
                                variant="subtitle1" 
                                color="text.secondary"
                                sx={{ mb: 3 }}
                            >
                                Sign in to your account
                            </Typography>
                        </Box>
                        
                        {error && (
                            <Alert 
                                severity="error" 
                                sx={{ 
                                    mb: 3, 
                                    width: '100%',
                                    borderRadius: 2,
                                }}
                            >
                                {error}
                            </Alert>
                        )}

                        <form 
                            onSubmit={handleSubmit}
                            style={{ width: '100%' }}
                        >
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                id="username"
                                label="Username"
                                name="username"
                                autoComplete="username"
                                autoFocus
                                value={formData.username}
                                onChange={handleChange}
                                variant="outlined"
                                sx={{
                                    mb: 2,
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                    }
                                }}
                            />
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                name="password"
                                label="Password"
                                type="password"
                                id="password"
                                autoComplete="current-password"
                                value={formData.password}
                                onChange={handleChange}
                                variant="outlined"
                                sx={{
                                    mb: 3,
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                    }
                                }}
                            />
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                size="large"
                                sx={{ 
                                    py: 1.5,
                                    borderRadius: 2,
                                    fontWeight: 600,
                                    textTransform: 'none',
                                    fontSize: '1rem',
                                }}
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        <CircularProgress size={24} sx={{ mr: 1, color: 'white' }} />
                                        Signing in...
                                    </Box>
                                ) : 'Sign In'}
                            </Button>
                            
                            <Box sx={{ mt: 4, textAlign: 'center' }}>
                                <Typography variant="caption" color="text.secondary">
                                    © {new Date().getFullYear()} Epoch. All rights reserved.
                                </Typography>
                            </Box>
                        </form>
                    </Box>
                </Paper>
            </Container>
        </Box>
    );
}