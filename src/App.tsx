import { HashRouter, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Toaster } from '@/components/ui/toaster';
import Layout from '@/components/layout/Layout';
import HomePage from '@/pages/HomePage';
import NotesPage from '@/pages/NotesPage';
import PdfConverterPage from '@/pages/PdfConverterPage';
import TodosPage from '@/pages/TodosPage';
import CalculatorPage from '@/pages/CalculatorPage';
import EmailTemplatesPage from '@/pages/EmailTemplatesPage';
import SettingsPage from '@/pages/SettingsPage';
import EasterEgg from '@/components/EasterEgg';
import Loader from '@/components/Loader';
import { useThemeStore } from '@/store/themeStore';

function App() {
  console.log('🎨 App component rendering');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    console.log('🔄 App useEffect running');
    
    try {
      console.log('🎨 Initializing theme');
      const store = useThemeStore.getState();
      const root = document.documentElement;
      const effectiveTheme = store.getEffectiveTheme();
      root.classList.remove('light', 'dark');
      root.classList.add(effectiveTheme);
      console.log('✅ Theme initialized:', effectiveTheme);
    } catch (error) {
      console.error('❌ Theme initialization error:', error);
    }

    console.log('⏱️ Setting loading timer');
    const timer = setTimeout(() => {
      console.log('✅ Loading finished, showing app');
      setIsLoading(false);
    }, 1500); 

    return () => {
      clearTimeout(timer);
    };
  }, []);

  if (isLoading) {
    return <Loader />;
  }

  console.log('🔀 App rendering HashRouter and routes');
  console.log('📍 Current pathname:', window.location.pathname);
  console.log('📍 Current hash:', window.location.hash);
  console.log('📍 Current href:', window.location.href);
  
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/pdf" element={<PdfConverterPage />} />
          <Route path="/todos" element={<TodosPage />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/email-templates" element={<EmailTemplatesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
        <EasterEgg />
      </Layout>
      <Toaster />
    </HashRouter>
  );
}

export default App;


