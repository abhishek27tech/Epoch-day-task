import { Box, Container, Toolbar, useMediaQuery, useTheme, CssBaseline } from '@mui/material';
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';

interface MainLayoutProps {
    children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { isAuthenticated } = useAuth();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const location = useLocation();
    const isChatPage = location.pathname.startsWith('/chat');
    const [sidebarVariant, setSidebarVariant] = useState<'temporary' | 'permanent'>(
        isMobile ? 'temporary' : 'permanent'
    );

    // Update sidebar variant based on screen size
    useEffect(() => {
        setSidebarVariant(isMobile ? 'temporary' : 'permanent');
        if (!isMobile && mobileOpen) {
            setMobileOpen(false);
        }
    }, [isMobile, mobileOpen]);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    if (!isAuthenticated) {
        return <>{children}</>;
    }

    return (
        <Box sx={{ display: 'flex', height: '100vh' }}>
            <CssBaseline />
            <Navbar onMenuClick={handleDrawerToggle} />
            <Sidebar
                open={mobileOpen}
                onClose={handleDrawerToggle}
                variant={sidebarVariant}
                width={240}
            />
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    width: { 
                        xs: '100%',
                        md: sidebarVariant === 'permanent' ? `calc(100% - ${240}px)` : '100%' 
                    },
                    backgroundColor: (theme) => theme.palette.background.default,
                    transition: theme.transitions.create(['width', 'margin'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.leavingScreen,
                    }),
                }}
            >
                <Toolbar /> {/* This creates space for the fixed AppBar */}
                <Box sx={{ 
                    flexGrow: 1, 
                    display: 'flex', 
                    flexDirection: 'column',
                    p: isChatPage ? 0 : { xs: 4, sm: 5 }
                }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}