import React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box, Typography, Button, Container } from '@mui/material';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';

// Create a minimal theme
const theme = createTheme();

// Simple Home component
function Home() {
  return (
    <Box sx={{ mt: 4, textAlign: 'center' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Epoch - Home
      </Typography>
      <Typography variant="body1" paragraph>
        This is a minimal version of the application.
      </Typography>
      <Button component={Link} to="/login" variant="contained" color="primary">
        Go to Login
      </Button>
    </Box>
  );
}

// Simple Login component
function Login() {
  return (
    <Box sx={{ mt: 4, textAlign: 'center' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Epoch - Login
      </Typography>
      <Typography variant="body1" paragraph>
        Login form will go here.
      </Typography>
      <Button component={Link} to="/" variant="contained" color="primary">
        Back to Home
      </Button>
    </Box>
  );
}

// Minimal App with only essential providers
export default function MinimalApp() {
  console.log('Rendering MinimalApp');
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Container maxWidth="sm">
          <Box sx={{ my: 4 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </Box>
        </Container>
      </BrowserRouter>
    </ThemeProvider>
  );
}
