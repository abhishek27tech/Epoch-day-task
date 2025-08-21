import { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Divider,
    Alert,
    CircularProgress,
} from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext';
import { useError } from '../../context/ErrorContext';
import { usersApi } from '../../services/api';

interface PasswordChangeForm {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export default function ProfilePage() {
    const { user } = useAuth();
    const { showError } = useError();
    const queryClient = useQueryClient();
    const [passwordForm, setPasswordForm] = useState<PasswordChangeForm>({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [formError, setFormError] = useState<string>('');

    const updatePasswordMutation = useMutation({
        mutationFn: (data: { currentPassword: string; newPassword: string }) =>
            usersApi.updatePassword(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] });
            setPasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
            setFormError('');
            showError('Password updated successfully');
        },
        onError: (error) => {
            setFormError('Failed to update password. Please check your current password.');
        },
    });

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setFormError('New passwords do not match');
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            setFormError('New password must be at least 6 characters long');
            return;
        }

        updatePasswordMutation.mutate({
            currentPassword: passwordForm.currentPassword,
            newPassword: passwordForm.newPassword,
        });
    };

    if (!user) {
        return <CircularProgress />;
    }

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Profile
            </Typography>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            User Information
                        </Typography>
                        <Box sx={{ mt: 2 }}>
                            <Typography variant="body1">
                                <strong>Username:</strong> {user.username}
                            </Typography>
                            <Typography variant="body1" sx={{ mt: 1 }}>
                                <strong>Role:</strong> {user.role}
                            </Typography>
                            <Typography variant="body1" sx={{ mt: 1 }}>
                                <strong>Member since:</strong>{' '}
                                {format(new Date(user.createdAt), 'MMMM dd, yyyy')}
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Change Password
                        </Typography>
                        <form onSubmit={handleSubmit}>
                            <Box sx={{ mt: 2 }}>
                                {formError && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {formError}
                                    </Alert>
                                )}

                                <TextField
                                    name="currentPassword"
                                    label="Current Password"
                                    type="password"
                                    fullWidth
                                    required
                                    value={passwordForm.currentPassword}
                                    onChange={handlePasswordChange}
                                    sx={{ mb: 2 }}
                                />

                                <TextField
                                    name="newPassword"
                                    label="New Password"
                                    type="password"
                                    fullWidth
                                    required
                                    value={passwordForm.newPassword}
                                    onChange={handlePasswordChange}
                                    sx={{ mb: 2 }}
                                />

                                <TextField
                                    name="confirmPassword"
                                    label="Confirm New Password"
                                    type="password"
                                    fullWidth
                                    required
                                    value={passwordForm.confirmPassword}
                                    onChange={handlePasswordChange}
                                    sx={{ mb: 2 }}
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={updatePasswordMutation.isPending}
                                >
                                    {updatePasswordMutation.isPending
                                        ? 'Updating...'
                                        : 'Update Password'}
                                </Button>
                            </Box>
                        </form>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}
