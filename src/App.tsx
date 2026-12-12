import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SidebarDrawer } from './components/SidebarDrawer';
import { LogoutModal } from './components/LogoutModal';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { DesignRoomPage } from './pages/DesignRoomPage';
import { AIGenerationPage } from './pages/AIGenerationPage';
import { ResultPage } from './pages/ResultPage';
import { ModifyChatPage } from './pages/ModifyChatPage';
import { FurniturePage } from './pages/FurniturePage';
import { FurnitureDetailsPage } from './pages/FurnitureDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { OrderDetailsPage } from './pages/OrderDetailsPage';
import { DesignersPage } from './pages/DesignersPage';
import { DesignerProfilePage } from './pages/DesignerProfilePage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { NotificationsPage } from './pages/NotificationsPage';

const AppContent: React.FC = () => {
  const { user, authLoading, currentPage } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#FAF8F5]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#1E1B18] border-t-transparent rounded-full animate-spin" />
          <span className="font-serif text-lg text-[#1E1B18] tracking-wider">
            AirSpace AI
          </span>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show the Auth flow (Login, Sign Up, Forgot Password)
  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E1B18] flex flex-col antialiased selection:bg-[#E2D5C3]">
      {/* Top Header */}
      <Navbar />

      {/* Main Page Content */}
      <main className="flex-1 w-full">
        {currentPage === 'home' && <HomePage />}
        {(currentPage === 'design_upload' || currentPage === 'design_type') && (
          <DesignRoomPage />
        )}
        {currentPage === 'ai_generating' && <AIGenerationPage />}
        {currentPage === 'design_result' && <ResultPage />}
        {currentPage === 'modify_chat' && <ModifyChatPage />}
        {currentPage === 'furniture' && <FurniturePage />}
        {currentPage === 'furniture_details' && <FurnitureDetailsPage />}
        {currentPage === 'cart' && <CartPage />}
        {currentPage === 'checkout' && <CheckoutPage />}
        {currentPage === 'order_confirmation' && <OrderConfirmationPage />}
        {currentPage === 'my_orders' && <MyOrdersPage />}
        {currentPage === 'order_details' && <OrderDetailsPage />}
        {currentPage === 'designers' && <DesignersPage />}
        {currentPage === 'designer_profile' && <DesignerProfilePage />}
        {currentPage === 'profile' && <ProfilePage />}
        {currentPage === 'settings' && <SettingsPage />}
        {currentPage === 'notifications' && <NotificationsPage />}
      </main>

      {/* Side Drawer */}
      <SidebarDrawer />

      {/* Logout Confirmation Dialog */}
      <LogoutModal />

      {/* Mobile Bottom Navigation (Hidden on modify_chat to allow full keyboard & input space) */}
      {currentPage !== 'modify_chat' && <MobileBottomNav />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
