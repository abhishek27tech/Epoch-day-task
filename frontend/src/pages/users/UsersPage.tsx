import { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    Dialog,
    DialogContent,
    DialogContentText,
    DialogActions,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi, authApi } from '../../services/api';
import type { User } from '../../types/models';
import { Role } from '../../types/models';
import UserList from '../../components/users/UserList';
import UserForm from '../../components/users/UserForm';

export default function UsersPage() {
    const queryClient = useQueryClient();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [error, setError] = useState<string>('');

    const createUserMutation = useMutation({
        mutationFn: async (userData: { username: string; password: string; role: Role }) => {
            console.log('Registering new user:', { username: userData.username, role: userData.role });
            const response = await authApi.register(userData);
            console.log('Registration successful:', { username: response.data.username, role: response.data.role });
            return response.data;
        },
        onSuccess: (data) => {
            console.log('User created successfully:', { username: data.username, role: data.role });
            queryClient.invalidateQueries({ queryKey: ['users'] });
            handleCloseForm();
        },
        onError: (error: any) => {
            console.error('Registration error:', {
                status: error.response?.status,
                message: error.response?.data?.message,
                error: error
            });
            
            const errorResponse = error.response?.data;
            console.log('Registration error details:', {
                status: error.response?.status,
                data: errorResponse,
                message: errorResponse?.message || errorResponse?.errors
            });

            if (error.response?.status === 403) {
                setError('You do not have permission to create new users.');
            } else if (error.response?.status === 400) {
                // Handle validation errors
                if (errorResponse?.errors) {
                    const errorMessages = Object.values(errorResponse.errors)
                        .flat()
                        .join(', ');
                    setError(errorMessages);
                } else {
                    setError(errorResponse?.message || 'Invalid user data provided.');
                }
            } else {
                setError('Failed to create user. Please try again.');
            }
        },
    });

    const updateUserMutation = useMutation({
        mutationFn: (data: { id: number; user: Partial<User> }) =>
            usersApi.updateUser(data.id, data.user),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            handleCloseForm();
        },
        onError: () => {
            setError('Failed to update user. Please try again.');
        },
    });

    const toggleUserStatusMutation = useMutation({
        mutationFn: (data: { id: number; isActive: boolean }) =>
            usersApi.updateUser(data.id, { isActive: data.isActive }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            setIsStatusDialogOpen(false);
        },
        onError: () => {
            setError('Failed to update user status. Please try again.');
        },
    });

    const handleOpenForm = () => {
        setError('');
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setSelectedUser(null);
        setIsFormOpen(false);
        setError('');
    };

    const handleSubmit = (userData: { username: string; password?: string; role: Role }) => {
        if (selectedUser) {
            updateUserMutation.mutate({
                id: selectedUser.id,
                user: {
                    role: userData.role,
                    ...(userData.password && { password: userData.password }),
                },
            });
        } else {
            if (!userData.password) {
                setError('Password is required for new users');
                return;
            }
            createUserMutation.mutate(userData as { username: string; password: string; role: Role });
        }
    };

    const handleEdit = (user: User) => {
        setSelectedUser(user);
        setIsFormOpen(true);
    };

    const handleToggleStatus = (user: User) => {
        setSelectedUser(user);
        setIsStatusDialogOpen(true);
    };

    const confirmToggleStatus = () => {
        if (selectedUser) {
            toggleUserStatusMutation.mutate({
                id: selectedUser.id,
                isActive: !selectedUser.isActive,
            });
        }
    };

    return (
        <Box>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4">Users</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenForm}
                >
                    New User
                </Button>
            </Box>

            <UserList
                onEdit={handleEdit}
                onToggleStatus={handleToggleStatus}
            />

            <UserForm
                open={isFormOpen}
                onClose={handleCloseForm}
                onSubmit={handleSubmit}
                initialData={selectedUser || undefined}
                isSubmitting={createUserMutation.isPending || updateUserMutation.isPending}
                error={error}
            />

            <Dialog
                open={isStatusDialogOpen}
                onClose={() => setIsStatusDialogOpen(false)}
            >
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to {selectedUser?.isActive ? 'deactivate' : 'activate'} this user?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setIsStatusDialogOpen(false)}
                        color="primary"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={confirmToggleStatus}
                        color={selectedUser?.isActive ? 'error' : 'success'}
                        variant="contained"
                        disabled={toggleUserStatusMutation.isPending}
                    >
                        {toggleUserStatusMutation.isPending
                            ? 'Processing...'
                            : selectedUser?.isActive
                            ? 'Deactivate'
                            : 'Activate'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
