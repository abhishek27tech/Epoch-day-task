import React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, Box, Typography, Button, Container } from '@mui/material';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import theme from './theme';

// Simple Home component
function Home() {
  return (
    <Box sx={{ mt: 4, textAlign: 'center' }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Welcome to Epoch
      </Typography>
      <Typography variant="body1" paragraph>
        This is a simplified version of the application.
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
        Login Page
      </Typography>
      <Typography variant="body1" paragraph>
        This is a simplified login page.
      </Typography>
      <Button component={Link} to="/" variant="contained" color="primary">
        Back to Home
      </Button>
    </Box>
  );
}

// Simple App without complex providers
export default function SimpleApp() {
  console.log('Rendering SimpleApp');
  
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Container maxWidth="sm">
          <Box sx={{ my: 4 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </Box>
        </Container>
      </BrowserRouter>
    </ThemeProvider>
  );
}




