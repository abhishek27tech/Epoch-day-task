import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
    Chip,
    Stack,
    TextField,
    MenuItem,
} from '@mui/material';
import {
    Edit as EditIcon,
    Block as BlockIcon,
    CheckCircle as ActiveIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { usersApi } from '../../services/api';
import type { User, RoleType } from '../../types/models';
import { useState } from 'react';

interface UserListProps {
    onEdit?: (user: User) => void;
    onToggleStatus?: (user: User) => void;
}

export default function UserList({ onEdit, onToggleStatus }: UserListProps) {
    const [roleFilter, setRoleFilter] = useState<RoleType | 'all'>('all');
    const [searchTerm, setSearchTerm] = useState('');

    const { data: users = [], isLoading } = useQuery({
        queryKey: ['users'],
        queryFn: () => usersApi.getUsers(),
    });

    const filteredUsers = users.filter(user => {
        const matchesRole = roleFilter === 'all' || user.role === roleFilter;
        const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesRole && matchesSearch;
    });

    const getRoleColor = (role: RoleType) => {
        return role === 'Manager' ? 'primary' : 'default';
    };

    return (
        <Box>
            <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                <TextField
                    label="Search users"
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ width: 300 }}
                />
                <TextField
                    select
                    label="Role"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value as RoleType | 'all')}
                    size="small"
                    sx={{ width: 200 }}
                >
                    <MenuItem value="all">All Roles</MenuItem>
                    <MenuItem value="Manager">Manager</MenuItem>
                    <MenuItem value="Developer">Developer</MenuItem>
                </TextField>
            </Stack>

            <TableContainer component={Paper}>
                <Table sx={{ minWidth: 650 }} aria-label="users table">
                    <TableHead>
                        <TableRow>
                            <TableCell>Username</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Created At</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    Loading...
                                </TableCell>
                            </TableRow>
                        ) : filteredUsers.length > 0 ? (
                            filteredUsers.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>{user.username}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={user.role}
                                            color={getRoleColor(user.role)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {format(new Date(user.createdAt), 'MMM dd, yyyy')}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={user.isActive ? 'Active' : 'Inactive'}
                                            color={user.isActive ? 'success' : 'error'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Edit">
                                            <IconButton
                                                size="small"
                                                onClick={() => onEdit?.(user)}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title={user.isActive ? 'Deactivate' : 'Activate'}>
                                            <IconButton
                                                size="small"
                                                onClick={() => onToggleStatus?.(user)}
                                                color={user.isActive ? 'error' : 'success'}
                                            >
                                                {user.isActive ? (
                                                    <BlockIcon fontSize="small" />
                                                ) : (
                                                    <ActiveIcon fontSize="small" />
                                                )}
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} align="center">
                                    No users found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}
