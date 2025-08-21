import App from './App';

export default function ApiIntegratedApp() {
    console.log('ApiIntegratedApp rendering');
  console.log('API URL:', import.meta.env.VITE_API_URL || 'http://localhost:5000/api');
  
    return <App />;
}