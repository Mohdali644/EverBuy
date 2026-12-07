import { useState, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Context Providers
import { CartProvider } from './context/CartContext';
import { UserProvider } from './context/UserContext';

// Core Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

// Drawers & Modals
import CartDrawer from './components/CartDrawer';
import GlobalModals from './components/GlobalModals';
import SignInModal from './components/SignInModal';

// Lazy-loaded Pages (reduces initial load size)
const Home = lazy(() => import('./pages/Home'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Orders = lazy(() => import('./pages/Orders'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#0a0f16] text-[#ff9900]">
    <i className="fa-solid fa-circle-notch fa-spin text-3xl"></i>
  </div>
);

export default function App() {
  const [locOpen, setLocOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(null);

  return (
    <UserProvider>
      <CartProvider>
        <Router>
          <ScrollToTop />

          <div className="min-h-screen bg-[#131921] flex flex-col font-sans">
            <Navbar
              setLocOpen={setLocOpen}
              setSignInOpen={setSignInOpen}
              setInfoOpen={setInfoOpen}
            />

            <main className="flex-grow">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/category" element={<CategoryPage />} />
                  <Route path="/category/:categoryId" element={<CategoryPage />} />
                  <Route path="/categories/:categoryId" element={<CategoryPage />} />
                  <Route path="/categories" element={<CategoryPage />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="*" element={<Home />} />
                </Routes>
              </Suspense>
            </main>

            <Footer />
            <CartDrawer />
            <SignInModal isOpen={signInOpen} onClose={() => setSignInOpen(false)} />
            <GlobalModals
              locOpen={locOpen}
              setLocOpen={setLocOpen}
              infoOpen={infoOpen}
              setInfoOpen={setInfoOpen}
            />
            <div id="toast-container" />
          </div>
        </Router>
      </CartProvider>
    </UserProvider>
  );
}