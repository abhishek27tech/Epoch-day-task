import React from 'react';
import ReactDOM from 'react-dom/client';
// import App from './App.tsx';
// import TestApp from './TestApp';
// import SimpleApp from './SimpleApp';
// import SimplifiedApp from './SimplifiedApp';
// import MinimalApp from './MinimalApp';
// import SimplifiedAuthApp from './SimplifiedAuthApp';
import ApiIntegratedApp from './ApiIntegratedApp';
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ApiIntegratedApp />
  </React.StrictMode>,
);