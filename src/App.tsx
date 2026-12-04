import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { CMSProvider, useCMS } from './context/CMSContext';
import { CartProvider } from './context/CartContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { AIChatWidget } from './components/AIChatWidget';
import { Background3DIcons } from './components/Background3DIcons';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShowroomPage } from './pages/ShowroomPage';
import { ContactPage } from './pages/ContactPage';
import { CustomPageView } from './pages/CustomPageView';
import { AccountPage } from './pages/AccountPage';

import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [aiChatOpen, setAiChatOpen] = useState(false);

  useEffect(() => {
    const handleOpenAI = () => setAiChatOpen(true);
    window.addEventListener('open-ai-chat', handleOpenAI);
    return () => window.removeEventListener('open-ai-chat', handleOpenAI);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] font-sans text-[#2F2D2A] selection:bg-[#B4925A] selection:text-white relative">
      <Background3DIcons />
      <Header onOpenAIChat={() => setAiChatOpen(true)} />
      <main className="flex-1 relative z-10">{children}</main>
      <div className="relative z-10">
        <Footer />
      </div>
      <CartDrawer />
      <WhatsAppButton />
      <AIChatWidget isOpen={aiChatOpen} onClose={() => setAiChatOpen(false)} />
    </div>
  );
};

const ProtectedAdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdminLoggedIn } = useCMS();
  if (!isAdminLoggedIn) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CMSProvider>
        <CartProvider>
          <BrowserRouter>
          <Routes>
            {/* Public Customer Routes */}
            <Route
              path="/"
              element={
                <AppLayout>
                  <HomePage
                    onOpenAIChat={() => {
                      const event = new CustomEvent('open-ai-chat');
                      window.dispatchEvent(event);
                    }}
                  />
                </AppLayout>
              }
            />
            <Route
              path="/shop"
              element={
                <AppLayout>
                  <ShopPage />
                </AppLayout>
              }
            />
            <Route
              path="/category/:slug"
              element={
                <AppLayout>
                  <ShopPage />
                </AppLayout>
              }
            />
            <Route
              path="/product/:slug"
              element={
                <AppLayout>
                  <ProductDetailPage />
                </AppLayout>
              }
            />
            <Route
              path="/showroom"
              element={
                <AppLayout>
                  <ShowroomPage />
                </AppLayout>
              }
            />
            <Route
              path="/contact"
              element={
                <AppLayout>
                  <ContactPage />
                </AppLayout>
              }
            />
            <Route
              path="/page/:slug"
              element={
                <AppLayout>
                  <CustomPageView />
                </AppLayout>
              }
            />
            <Route
              path="/account"
              element={
                <AppLayout>
                  <AccountPage />
                </AppLayout>
              }
            />

            {/* CMS Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/*"
              element={
                <ProtectedAdminRoute>
                  <AdminDashboard />
                </ProtectedAdminRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </CMSProvider>
    </MotionConfig>
  );
}

export default App;
