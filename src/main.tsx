import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';


console.log('🚀 main.tsx loaded');
console.log('📍 window.electronAPI:', typeof window !== 'undefined' ? (window as any).electronAPI : 'window undefined');
console.log('📍 window.process:', typeof window !== 'undefined' ? (window as any).process : 'window undefined');

const rootElement = document.getElementById('root');
console.log('📍 Root element found:', !!rootElement);

try {
  if (!rootElement) {
    console.log('⚠️ Root element not found, creating new one');
    const newRoot = document.createElement('div');
    newRoot.id = 'root';
    document.body.appendChild(newRoot);
    
    console.log('✅ Creating React root on new element');
    ReactDOM.createRoot(newRoot).render(
      <React.StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </React.StrictMode>,
    );
    console.log('✅ React app rendered');
  } else {
    console.log('✅ Creating React root on existing element');
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </React.StrictMode>,
    );
    console.log('✅ React app rendered');
  }
} catch (error) {
  console.error('❌ Error rendering React app:', error);
  console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
  throw error;
}


