import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EnquiryModal from './components/EnquiryModal';
import LightboxModal from './components/LightboxModal';
import TripCartDrawer from './components/TripCartDrawer';
import CustomCursor from './components/CustomCursor';
import ErrorBoundary from './components/ErrorBoundary';
import { CartProvider, useCart } from './context/CartContext';
import { PreferencesProvider } from './context/PreferencesContext';
import { useLenis } from './hooks/useLenis';
import { testFirestoreConnection } from './lib/firebase';

import Home from './pages/Home';
import Tours from './pages/Tours';
import TourDetail from './pages/TourDetail';
import Destinations from './pages/Destinations';
import DestinationDetail from './pages/DestinationDetail';
import Gallery from './pages/Gallery';
import About from './pages/About';
import Team from './pages/Team';
import Contact from './pages/Contact';
import B2B from './pages/B2B';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Faq from './pages/Faq';
import Legal from './pages/Legal';
import Login from './pages/Login';

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function AppShell() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryPackageSlug, setEnquiryPackageSlug] = useState<string | undefined>(
    undefined
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const { isCartOpen } = useCart();

  useLenis(!enquiryOpen && lightboxIndex === null && !isCartOpen);

  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  const handleOpenEnquiry = (packageSlug?: string) => {
    setEnquiryPackageSlug(packageSlug);
    setEnquiryOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <ScrollToTopOnRouteChange />
      <CustomCursor />
      <Navbar onOpenEnquiry={handleOpenEnquiry} />

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                onOpenEnquiry={handleOpenEnquiry}
                onOpenLightbox={setLightboxIndex}
              />
            }
          />
          <Route
            path="/tours"
            element={<Tours onOpenEnquiry={handleOpenEnquiry} />}
          />
          <Route
            path="/tours/:slug"
            element={<TourDetail onOpenEnquiry={handleOpenEnquiry} />}
          />
          <Route path="/destinations" element={<Destinations />} />
          <Route
            path="/destinations/:slug"
            element={<DestinationDetail onOpenEnquiry={handleOpenEnquiry} />}
          />
          <Route
            path="/gallery"
            element={<Gallery onOpenLightbox={setLightboxIndex} />}
          />
          <Route
            path="/about"
            element={<About onOpenEnquiry={handleOpenEnquiry} />}
          />
          <Route path="/team" element={<Team />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/b2b"
            element={<B2B onOpenEnquiry={handleOpenEnquiry} />}
          />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/legals" element={<Legal />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="*"
            element={
              <Home
                onOpenEnquiry={handleOpenEnquiry}
                onOpenLightbox={setLightboxIndex}
              />
            }
          />
        </Routes>
      </div>

      <Footer />

      <TripCartDrawer onEnquireCart={handleOpenEnquiry} />

      <EnquiryModal
        isOpen={enquiryOpen}
        initialPackageSlug={enquiryPackageSlug}
        onClose={() => setEnquiryOpen(false)}
      />

      <LightboxModal
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PreferencesProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </PreferencesProvider>
    </ErrorBoundary>
  );
}
