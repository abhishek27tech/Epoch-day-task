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
    Card,
    CardContent,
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
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Personal Information
                            </Typography>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Username
                                </Typography>
                                <Typography variant="body1">
                                    {user?.username || 'N/A'}
                                </Typography>
                            </Box>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Role
                                </Typography>
                                <Typography variant="body1">
                                    {user?.role || 'N/A'}
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Member Since
                                </Typography>
                                <Typography variant="body1">
                                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Account Statistics
                            </Typography>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Total Tasks Completed
                                </Typography>
                                <Typography variant="h4" color="primary">
                                    {user?.totalTasksCompleted || 0}
                                </Typography>
                            </Box>
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Total Hours Worked
                                </Typography>
                                <Typography variant="h4" color="secondary">
                                    {user?.totalHoursWorked ? user.totalHoursWorked.toFixed(1) : '0.0'}h
                                </Typography>
                            </Box>
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Achievements Earned
                                </Typography>
                                <Typography variant="h4" color="success.main">
                                    {user?.achievementsEarned || 0}
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}
