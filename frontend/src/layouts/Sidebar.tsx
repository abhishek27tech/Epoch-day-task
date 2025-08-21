import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    Typography,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    Assignment as TaskIcon,
    People as PeopleIcon,
    Person as ProfileIcon,
    FolderSpecial as ProjectsIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
    open: boolean;
    onClose: () => void;
    width?: number;
    variant?: 'permanent' | 'temporary';
}

export default function Sidebar({ open, onClose, width = 240, variant = 'temporary' }: SidebarProps) {
    const navigate = useNavigate();
    const location = useLocation();
    const { isManager } = useAuth();

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
        { text: 'Tasks', icon: <TaskIcon />, path: '/tasks' },
        { text: 'Projects', icon: <ProjectsIcon />, path: '/projects' },
        { text: 'Profile', icon: <ProfileIcon />, path: '/profile' },
        ...(isManager ? [{ text: 'Users', icon: <PeopleIcon />, path: '/users' }] : []),
    ];

    const handleNavigation = (path: string) => {
        navigate(path);
        if (window.innerWidth < 600) {
            onClose();
        }
    };

    const drawerContent = (
        <Box sx={{ overflow: 'auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                p: 2,
                borderBottom: '1px solid rgba(0, 0, 0, 0.08)'
            }}>
                <Typography variant="h6" sx={{ 
                    fontWeight: 'bold', 
                    color: 'primary.main',
                    letterSpacing: '0.5px'
                }}>
                    EPOCH
                </Typography>
            </Box>
            
            <List sx={{ flexGrow: 1, pt: 2 }}>
                {menuItems.map((item) => (
                    <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                        <ListItemButton
                            selected={location.pathname === item.path}
                            onClick={() => handleNavigation(item.path)}
                            sx={{
                                borderRadius: 2,
                                mx: 1,
                                '&.Mui-selected': {
                                    backgroundColor: 'primary.light',
                                    color: 'primary.contrastText',
                                    '& .MuiListItemIcon-root': {
                                        color: 'primary.contrastText',
                                    },
                                },
                                '&:hover': {
                                    backgroundColor: 'action.hover',
                                },
                            }}
                        >
                            <ListItemIcon sx={{
                                minWidth: 40,
                                color: location.pathname === item.path ? 'primary.contrastText' : 'inherit'
                            }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
            
            <Box sx={{ p: 2, borderTop: '1px solid rgba(0, 0, 0, 0.08)' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center' }}>
                    © {new Date().getFullYear()} Epoch
                </Typography>
            </Box>
        </Box>
    );

    return variant === 'permanent' ? (
        <Drawer
            variant="permanent"
            open
            sx={{
                width,
                flexShrink: 0,
                display: { xs: 'none', md: 'block' },
                '& .MuiDrawer-paper': {
                    width,
                    boxSizing: 'border-box',
                    borderRight: '1px solid rgba(0, 0, 0, 0.08)',
                    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.05)',
                },
            }}
        >
            {drawerContent}
        </Drawer>
    ) : (
        <Drawer
            variant="temporary"
            open={open}
            onClose={onClose}
            ModalProps={{
                keepMounted: true, // Better open performance on mobile
            }}
            sx={{
                '& .MuiDrawer-paper': {
                    width,
                    boxSizing: 'border-box',
                    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.15)',
                },
            }}
        >
            {drawerContent}
        </Drawer>
    );
}