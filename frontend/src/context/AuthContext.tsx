import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, RoleType } from '../types/models';

import { authApi, authErrorEvent } from '../services/api';
import { jwtDecode } from 'jwt-decode';
import { useError } from './ErrorContext';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (token: string) => Promise<User>;
    logout: () => void;
    isAuthenticated: boolean;
    isManager: boolean;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    console.log('AuthProvider mounted');
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { showError } = useError();

    const logout = useCallback(() => {
        console.log('Logging out user');
        localStorage.removeItem('token');
        setUser(null);
    }, []);

    // Function to fetch user data
    const fetchUserData = useCallback(async (): Promise<User> => {
        try {
            const response = await authApi.getCurrentUser();
            setUser(response.data);
            return response.data;
        } catch (error: any) {
            if (error.response?.status === 401) {
                logout();
            } else {
                console.error('Error fetching user data:', error);
                showError('Failed to load user data');
            }
            throw error;
        }
    }, [logout, showError]);

    const refreshUser = async () => {
        const token = localStorage.getItem('token');
        if (!token || !validateToken(token)) {
            logout();
            return;
        }
        await fetchUserData();
    };

    // Handle auth errors from API
    useEffect(() => {
        // Add a buffer to prevent multiple unauthorized events from triggering multiple logouts
        let lastLogoutTime = 0;
        const logoutCooldown = 5000; // Increased to 5 seconds cooldown
        
        const handleAuthError = () => {
            console.log('Received unauthorized event');
            
            // Check if we've recently logged out to prevent event cascading
            const now = Date.now();
            if (now - lastLogoutTime < logoutCooldown) {
                console.log('Ignoring unauthorized event - within cooldown period');
                return;
            }
            
            // Check if we have a token before logging out
            if (!localStorage.getItem('token')) {
                console.log('Ignoring unauthorized event - already logged out');
                return;
            }
            
            // Check if the current user is still valid
            if (user && user.id) {
                console.log('User still exists, attempting to refresh token instead of logout');
                // Try to refresh the user data instead of immediate logout
                refreshUser().catch(() => {
                    console.log('Refresh failed, proceeding with logout');
                    lastLogoutTime = now;
                    logout();
                });
                return;
            }
            
            lastLogoutTime = now;
            logout();
        };

        authErrorEvent.addEventListener('unauthorized', handleAuthError);
        return () => {
            authErrorEvent.removeEventListener('unauthorized', handleAuthError);
        };
    }, [logout, user, refreshUser]);

    // Function to validate token
    const validateToken = useCallback((token: string): boolean => {
        try {
            // Check if token exists and is a string
            if (!token || typeof token !== 'string') {
                console.error('Invalid token format');
                return false;
            }

            // Check if token is in JWT format (three parts separated by dots)
            if (!token.match(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/)) {
                console.error('Token does not match JWT format');
                return false;
            }

            // Decode and validate token
            const decodedToken = jwtDecode<{
                exp: number;
                sub: string;
                nameid: string; // ClaimTypes.NameIdentifier
                unique_name: string; // ClaimTypes.Name
                'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': string | string[];
                role?: string | string[];
                [key: string]: any;
            }>(token);
            
            // Log detailed token info for debugging
            console.log('Token validation:', {
                expires: new Date(decodedToken.exp * 1000).toISOString(),
                isExpired: decodedToken.exp * 1000 < Date.now(),
                subject: decodedToken.sub,
                nameId: decodedToken.nameid,
                username: decodedToken.unique_name,
                role: decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
                roleType: typeof decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
                allClaims: decodedToken
            });

            // Check expiration with a 5-minute buffer to prevent edge cases
            const bufferTime = 5 * 60 * 1000; // 5 minutes in milliseconds
            if (decodedToken.exp * 1000 < (Date.now() - bufferTime)) {
                console.error('Token has expired or will expire soon');
                return false;
            }

            // Check required claims - subject can be either 'sub' or 'nameid'
            const hasSubject = !!(decodedToken.sub || decodedToken.nameid);
            const role = decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
            
            if (!hasSubject || !role) {
                console.error('Token missing required claims', {
                    hasSubject,
                    hasRole: !!role,
                    subject: decodedToken.sub,
                    nameId: decodedToken.nameid,
                    roleValue: role
                });
                return false;
            }
            
            // Validate role value - handle both string and array formats
            let roleValue = role;
            if (Array.isArray(role)) {
                console.log('Role is an array:', role);
                roleValue = role[0]; // Take first value if it's an array
            }
            
            if (roleValue !== 'Manager' && roleValue !== 'Developer') {
                console.error('Invalid role value in token', { roleValue, originalRole: role });
                return false;
            }
            
            console.log('Role validation passed:', { roleValue });

            return true;
        } catch (error) {
            console.error('Token validation error:', error);
            return false;
        }
    }, []);

    // Check authentication status on mount
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            
            if (!token) {
                setIsLoading(false);
                return;
            }

            if (!validateToken(token)) {
                logout();
                setIsLoading(false);
                return;
            }

            try {
                await fetchUserData();
            } catch {
                // Error already handled in fetchUserData
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, [validateToken, fetchUserData, logout]);

    const login = async (token: string) => {
        console.log('Processing login token:', {
            tokenPreview: token.substring(0, 20) + '...',
            length: token.length
        });
        setIsLoading(true);

        try {
            // Validate the token format and expiration
            if (!validateToken(token)) {
                throw new Error('Invalid token');
            }

            // Store the raw token
            localStorage.setItem('token', token);
            console.log('Token stored in localStorage');

            // Decode token to get initial user data
            const decodedToken = jwtDecode<{
                sub: string;
                nameid: string; // ClaimTypes.NameIdentifier
                unique_name: string; // ClaimTypes.Name
                'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': string;
            }>(token);

            // Get role from token, handling array format
            let role = decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
            if (Array.isArray(role)) {
                role = role[0]; // Take first value if it's an array
            }
            
            // Extract user ID from either 'sub' or 'nameid' claim
            const userId = decodedToken.nameid || decodedToken.sub;
            if (!userId) {
                throw new Error('Token missing user ID claim');
            }
            
            // Set initial user data from token
            const initialUser: User = {
                id: parseInt(userId),
                username: decodedToken.unique_name,
                role: role as RoleType,
                createdAt: new Date().toISOString(), // Will be updated by fetchUserData
                isActive: true // Default to true, will be updated by fetchUserData if needed
            };
            setUser(initialUser);

            // Fetch complete user data
            try {
                const userData = await fetchUserData();
                console.log('User data fetched successfully:', {
                    userId: userData.id,
                    username: userData.username,
                    role: userData.role,
                    isActive: userData.isActive
                });

                            // Check if user is active (default to true if not provided)
            if (userData.isActive === false) {
                throw new Error('Your account has been deactivated. Please contact an administrator.');
            }

                return userData;
            } catch (error: any) {
                console.error('Failed to fetch user data:', {
                    status: error.response?.status,
                    message: error.message,
                    responseData: error.response?.data
                });

                // Handle specific error cases
                if (error.response?.status === 403) {
                    // Try to get a new token and retry once
                    try {
                        const token = localStorage.getItem('token');
                        if (token) {
                            const userData = await fetchUserData();
                            return userData;
                        }
                    } catch (retryError) {
                        console.error('Retry failed:', retryError);
                    }
                    throw new Error('Session expired. Please log in again.');
                } else if (error.response?.status === 401) {
                    throw new Error('Your session has expired. Please log in again.');
                } else if (error.message) {
                    throw error;
                } else {
                    throw new Error('Failed to load user data. Please try again.');
                }
            }
        } catch (error) {
            console.error('Login error:', error);
            logout();
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const value = {
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
        isManager: user?.role === 'Manager' || (Array.isArray(user?.role) && user?.role.includes('Manager')),
        refreshUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}