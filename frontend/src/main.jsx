import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#1E293B',
          color: '#f1f5f9',
          border: '1px solid #334155',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '13px',
        },
        success: { iconTheme: { primary: '#22C55E', secondary: '#1E293B' } },
        error:   { iconTheme: { primary: '#EF4444', secondary: '#1E293B' } },
      }}
    />
  </React.StrictMode>
);
