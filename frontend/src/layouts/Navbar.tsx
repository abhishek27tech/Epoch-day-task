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
    AccountCircle, 
    Menu as MenuIcon, 
    Notifications as NotificationsIcon,
    Settings as SettingsIcon,
    ExitToApp as LogoutIcon,
    Person as PersonIcon
} from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
    onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
    const navigate = useNavigate();
    const { user, logout, isManager } = useAuth();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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
                boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.08)',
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
                        <MenuIcon />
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

                {user ? (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        {!isMobile && (
                            <>
                                <Tooltip title="Notifications">
                                    <IconButton color="inherit" sx={{ mx: 1 }}>
                                        <Badge badgeContent={0} color="error">
                                            <NotificationsIcon />
                                        </Badge>
                                    </IconButton>
                                </Tooltip>
                                
                                <Chip
                                    label={user.role}
                                    color="primary"
                                    size="small"
                                    variant="outlined"
                                    sx={{ mx: 1 }}
                                />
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
                                    backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                },
                                px: 1,
                                py: 0.5,
                            }}
                            onClick={handleMenu}
                        >
                            <Avatar 
                                sx={{ 
                                    width: 32, 
                                    height: 32,
                                    bgcolor: 'primary.main',
                                    fontSize: '1rem',
                                }}
                            >
                                {user.username.charAt(0).toUpperCase()}
                            </Avatar>
                            
                            {!isMobile && (
                                <Typography 
                                    variant="body2" 
                                    sx={{ 
                                        ml: 1,
                                        fontWeight: 500
                                    }}
                                >
                                    {user.username}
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
                            open={Boolean(anchorEl)}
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
                            <Box sx={{ px: 2, py: 1 }}>
                                <Typography variant="subtitle2" color="text.secondary">
                                    Signed in as
                                </Typography>
                                <Typography variant="body1" fontWeight="medium">
                                    {user.username}
                                </Typography>
                            </Box>
                            
                            <Divider sx={{ my: 1 }} />
                            
                            <MenuItem onClick={handleProfile}>
                                <PersonIcon fontSize="small" sx={{ mr: 2 }} />
                                Profile
                            </MenuItem>
                            
                            {isManager && (
                                <MenuItem onClick={() => navigate('/users')}>
                                    <SettingsIcon fontSize="small" sx={{ mr: 2 }} />
                                    User Management
                                </MenuItem>
                            )}
                            
                            <Divider sx={{ my: 1 }} />
                            
                            <MenuItem onClick={handleLogout}>
                                <LogoutIcon fontSize="small" sx={{ mr: 2 }} />
                                Logout
                            </MenuItem>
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