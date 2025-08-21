import { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Stack,
    Alert,
} from '@mui/material';
import type { User } from '../../types/models';
import { Role, RoleLabels } from '../../types/models';

interface UserFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: { username: string; password?: string; role: Role }) => void;
    initialData?: User;
    isSubmitting?: boolean;
    error?: string;
}

export default function UserForm({
    open,
    onClose,
    onSubmit,
    initialData,
    isSubmitting,
    error,
}: UserFormProps) {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: Role.Developer,
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                username: initialData.username,
                password: '', // Don't show existing password
                role: initialData.role,
            });
        } else {
            setFormData({
                username: '',
                password: '',
                role: 'Developer',
            });
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const [validationError, setValidationError] = useState('');

    const validateForm = () => {
        const username = formData.username.trim();
        const password = formData.password.trim();

        // Username validation
        if (!username) {
            setValidationError('Username is required');
            return false;
        }
        if (username.length < 3) {
            setValidationError('Username must be at least 3 characters long');
            return false;
        }
        if (username.length > 100) {
            setValidationError('Username cannot exceed 100 characters');
            return false;
        }

        // Password validation for new users
        if (!initialData) {
            if (!password) {
                setValidationError('Password is required for new users');
                return false;
            }
            if (password.length < 6) {
                setValidationError('Password must be at least 6 characters long');
                return false;
            }
            if (password.length > 100) {
                setValidationError('Password cannot exceed 100 characters');
                return false;
            }
        }

        // Password validation for existing users (only if provided)
        if (initialData && password) {
            if (password.length < 6) {
                setValidationError('Password must be at least 6 characters long');
                return false;
            }
            if (password.length > 100) {
                setValidationError('Password cannot exceed 100 characters');
                return false;
            }
        }

        return true;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setValidationError('');
        
        if (!validateForm()) {
            return;
        }

        const submitData = {
            username: formData.username.trim(),
            role: formData.role,
            ...(formData.password && { password: formData.password }),
        };
        
        console.log('Submitting user form:', { 
            username: submitData.username,
            role: submitData.role,
            isNewUser: !initialData
        });
        
        onSubmit(submitData);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <form onSubmit={handleSubmit}>
                <DialogTitle>
                    {initialData ? 'Edit User' : 'Create New User'}
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 1 }}>
                        {(error || validationError) && (
                            <Alert severity="error">
                                {validationError || error}
                            </Alert>
                        )}

                        <TextField
                            name="username"
                            label="Username"
                            fullWidth
                            required
                            value={formData.username}
                            onChange={handleChange}
                            disabled={!!initialData}
                        />

                        <TextField
                            name="password"
                            label={initialData ? 'New Password (optional)' : 'Password'}
                            type="password"
                            fullWidth
                            required={!initialData}
                            value={formData.password}
                            onChange={handleChange}
                        />

                        <FormControl fullWidth>
                            <InputLabel>Role</InputLabel>
                            <Select
                                value={formData.role}
                                label="Role"
                                onChange={(e) => setFormData(prev => ({
                                    ...prev,
                                    role: e.target.value as Role
                                }))}
                            >
                                <MenuItem value={Role.Developer}>{RoleLabels[Role.Developer]}</MenuItem>
                                <MenuItem value={Role.Manager}>{RoleLabels[Role.Manager]}</MenuItem>
                            </Select>
                        </FormControl>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Saving...' : 'Save'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
