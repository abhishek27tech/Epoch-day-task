import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircularProgress, Box } from '@mui/material';
import type { User } from '../types/models';

interface ProtectedRouteProps {
    children: React.ReactNode | ((props: { user: User | null }) => React.ReactNode);
    requireManager?: boolean;
}

export default function ProtectedRoute({ children, requireManager = false }: ProtectedRouteProps) {
    const { isAuthenticated, isLoading, isManager, user } = useAuth();
    const location = useLocation();

    console.log('ProtectedRoute evaluation:', {
        path: location.pathname,
        isLoading,
        isAuthenticated,
        isManager,
        requireManager,
        hasUser: !!user,
        userRole: user?.role
    });

    if (isLoading) {
        console.log('Auth loading, showing spinner');
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <CircularProgress />
            </Box>
        );
    }

    // Not authenticated
    if (!isAuthenticated || !user) {
        console.log('Access denied: Not authenticated', {
            path: location.pathname,
            returnTo: location.pathname !== '/login' ? location.pathname : undefined
        });
        
        return <Navigate 
            to="/login" 
            state={{ from: location.pathname !== '/login' ? location : undefined }} 
            replace 
        />;
    }

    // Check manager requirement
    if (requireManager && !isManager) {
        console.log('Access denied: Manager role required', {
            path: location.pathname,
            userRole: user.role
        });
        return <Navigate to="/dashboard" replace />;
    }

    console.log('Access granted:', {
        path: location.pathname,
        userRole: user.role
    });
    
    return <>{typeof children === 'function' ? children({ user }) : children}</>;
}