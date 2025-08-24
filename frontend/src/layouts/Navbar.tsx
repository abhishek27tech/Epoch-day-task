import { 
    AppBar, 
    Box, 
    Button, 
    IconButton, 
    Menu, 
    MenuItem, 
    Toolbar, 
    Typography, 
    Avatar, 
    useTheme,
    Chip,
    Badge,
    Tooltip,
    useMediaQuery,
    Divider
} from '@mui/material';
import { 
    User, 
    Menu as MenuIcon, 
    Bell,
    Settings,
    LogOut,
    User as PersonIcon,
    Award,
    MessageCircle,
    Clock
} from 'react-feather';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationsPanel from '../components/notifications/NotificationsPanel';
import { notificationsApi } from '../services/api';
import notificationService, { notificationEvents } from '../services/notificationService';
import chatService from '../services/chatService';

interface NavbarProps {
    onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
    const navigate = useNavigate();
    const { user, logout, isManager, isLoading } = useAuth();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    
    // Helper function to safely get user initials
    const getUserInitials = (username?: string) => {
        if (!username || typeof username !== 'string') {
            return '?';
        }
        return username.charAt(0).toUpperCase();
    };
    
    // Initialize notification and chat services
    useEffect(() => {
        if (user) {
            const token = localStorage.getItem('token') || '';
            if (token) {
                notificationService.initializeNotificationService(token);
                chatService.startConnection();
            }
        }
        
        return () => {
            notificationService.stopNotificationService();
            chatService.stopConnection();
        };
    }, [user]);

    const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
        handleClose();
    };

    const handleProfile = () => {
        navigate('/profile');
        handleClose();
    };

    return (
        <AppBar 
            position="fixed" 
            sx={{ 
                zIndex: (theme) => theme.zIndex.drawer + 1,
                backgroundColor: 'background.paper',
                color: 'text.primary',
                boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.3)',
            }}
            elevation={0}
        >
            <Toolbar>
                {user && (
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={onMenuClick}
                        sx={{ 
                            mr: 2,
                            display: { md: 'none' }
                        }}
                    >
                        <MenuIcon size={24} />
                    </IconButton>
                )}
                
                <Box 
                    sx={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        mr: 2
                    }}
                >
                    <Typography 
                        variant="h6" 
                        component="div" 
                        sx={{ 
                            fontWeight: 'bold',
                            color: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            letterSpacing: '0.5px'
                        }}
                    >
                        EPOCH
                    </Typography>
                </Box>

                <Box sx={{ flexGrow: 1 }} />

                {isLoading ? (
                    // Loading state
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
                            <Avatar 
                                sx={{ 
                                    width: 32, 
                                    height: 32,
                                    bgcolor: 'grey.300',
                                    fontSize: '1rem',
                                }}
                            >
                                <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: 'grey.400' }} />
                            </Avatar>
                            
                            {!isMobile && (
                                <Typography 
                                    variant="body2" 
                                    sx={{ 
                                        ml: 1,
                                        fontWeight: 500,
                                        color: 'text.secondary'
                                    }}
                                >
                                    Loading...
                                </Typography>
                            )}
                        </Box>
                    </Box>
                ) : user ? (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {!isMobile && (
                            <>
                                <NotificationsPanel />
                                
                                {user.role && (
                                    <Chip
                                        label={user.role}
                                        color="primary"
                                        size="small"
                                        variant="outlined"
                                        sx={{ mx: 1 }}
                                    />
                                )}
                            </>
                        )}
                        
                        <Box 
                            sx={{ 
                                display: 'flex', 
                                alignItems: 'center',
                                ml: 2,
                                cursor: 'pointer',
                                borderRadius: 2,
                                '&:hover': {
                                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                                },
                                px: 1,
                                py: 0.5,
                            }}
                            onClick={user ? handleMenu : undefined}
                        >
                            <Avatar 
                                sx={{ 
                                    width: 32, 
                                    height: 32,
                                    bgcolor: 'primary.main',
                                    fontSize: '1rem',
                                }}
                            >
                                {getUserInitials(user.username)}
                            </Avatar>
                            
                            {!isMobile && (
                                <Typography 
                                    variant="body2" 
                                    sx={{ 
                                        ml: 1,
                                        fontWeight: 500
                                    }}
                                >
                                    {user.username || 'Unknown User'}
                                </Typography>
                            )}
                        </Box>
                        
                        <Menu
                            id="menu-appbar"
                            anchorEl={anchorEl}
                            anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'right',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            open={Boolean(anchorEl) && Boolean(user)}
                            onClose={handleClose}
                            PaperProps={{
                                elevation: 3,
                                sx: {
                                    borderRadius: 2,
                                    minWidth: 180,
                                    mt: 1,
                                    '& .MuiMenuItem-root': {
                                        px: 2,
                                        py: 1,
                                        borderRadius: 1,
                                        mx: 1,
                                        my: 0.5,
                                    },
                                }
                            }}
                        >
                            {user && (
                                <>
                                    <Box sx={{ px: 2, py: 1 }}>
                                        <Typography variant="subtitle2" color="text.secondary">
                                            Signed in as
                                        </Typography>
                                        <Typography variant="body1" fontWeight="medium">
                                            {user.username || 'Unknown User'}
                                        </Typography>
                                    </Box>
                                    
                                    <Divider sx={{ my: 1 }} />
                                    
                                    <MenuItem onClick={handleProfile}>
                                        <PersonIcon size={16} style={{ marginRight: 16 }} />
                                        Profile
                                    </MenuItem>
                                    
                                    {isManager && user.role === 'Manager' && (
                                        <MenuItem onClick={() => navigate('/users')}>
                                            <Settings size={16} style={{ marginRight: 16 }} />
                                            User Management
                                        </MenuItem>
                                    )}
                                    
                                    <Divider sx={{ my: 1 }} />
                                    
                                    <MenuItem onClick={handleLogout}>
                                        <LogOut size={16} style={{ marginRight: 16 }} />
                                        Logout
                                    </MenuItem>
                                </>
                            )}
                        </Menu>
                    </Box>
                ) : (
                    <Button 
                        variant="contained" 
                        onClick={() => navigate('/login')}
                        sx={{
                            px: 3,
                            py: 1,
                        }}
                    >
                        Login
                    </Button>
                )}
            </Toolbar>
        </AppBar>
    );
}