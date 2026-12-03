import React, { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AuthenticateWithRedirectCallback } from "@clerk/react";
import { AtelierProvider, useAtelier } from "@/context/AtelierContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SelectionDrawer from "@/components/SelectionDrawer";
import CreationModal from "@/components/CreationModal";
import LandingPage from "@/pages/LandingPage";
import CollectionPage from "@/pages/CollectionPage";
import ArchivePage from "@/pages/ArchivePage";
import AtelierPage from "@/pages/AtelierPage";
import FilmsPage from "@/pages/FilmsPage";
import AppointmentPage from "@/pages/AppointmentPage";
import SignInPage from "@/pages/SignInPage";
import SignUpPage from "@/pages/SignUpPage";
import ProfilePage from "@/pages/ProfilePage";
import AdminPage from "@/pages/AdminPage";
import { Creation } from "@/data/collections";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const {
    currency,
    fittingItems,
    toggleFitting,
    removeFitting,
    bagItems,
    acquireRTW,
    updateBagQty,
    clearBag,
    drawerOpen,
    drawerTab,
    openDrawer,
    closeDrawer,
    activeCreation,
    setActiveCreation,
  } = useAtelier();

  const handleCloseModal = () => {
    setActiveCreation(null);
    const segments = pathname.split("/").filter(Boolean);
    if (
      segments.length === 2 &&
      ["haute-couture", "bridal", "ready-to-wear", "couture-archive"].includes(
        segments[0]
      )
    ) {
      navigate(`/${segments[0]}`, { replace: true });
    }
  };

  const handleBookFromModal = (creation: Creation) => {
    if (!fittingItems.some((i) => i.id === creation.id)) {
      toggleFitting(creation);
    }
    setActiveCreation(null);
    navigate("/book-an-appointment");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#161412]">
      <ScrollToTop />
      <Navbar />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/haute-couture/:slug?"
            element={
              <CollectionPage
                line="couture"
                basePath="/haute-couture"
                eyebrow="2026–2027 & Seasonal Presentations"
                title="Haute Couture"
                description="One-of-one architectural eveningwear handcrafted with Swarovski crystal lattice, silk gazar, and Filipino heritage beadwork."
              />
            }
          />
          <Route
            path="/bridal/:slug?"
            element={
              <CollectionPage
                line="bridal"
                basePath="/bridal"
                eyebrow="Bridal Couture & Made-to-Measure"
                title="Bridal"
                description="Ethereal ballgowns, sculpted trumpet silhouettes, and cathedral-veil creations tailored through private salon consultations."
              />
            }
          />
          <Route
            path="/ready-to-wear/:slug?"
            element={
              <CollectionPage
                line="rtw"
                basePath="/ready-to-wear"
                eyebrow="Capsule Acquisitions"
                title="Ready-to-Wear"
                description="Fluid mulberry silk-crepe columns and crystal-lapel evening tailoring available for immediate private acquisition or made-to-measure sizing."
              />
            }
          />
          <Route path="/couture-archive/:slug?" element={<ArchivePage />} />
          <Route path="/atelier" element={<AtelierPage />} />
          <Route path="/films" element={<FilmsPage />} />
          <Route path="/book-an-appointment" element={<AppointmentPage />} />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin/*" element={<AdminPage />} />
          <Route
            path="/sso-callback"
            element={<AuthenticateWithRedirectCallback />}
          />
          <Route path="*" element={<LandingPage />} />
        </Routes>
      </div>

      <Footer />

      <CreationModal
        creation={activeCreation}
        currency={currency}
        isSavedToFitting={
          activeCreation
            ? fittingItems.some((i) => i.id === activeCreation.id)
            : false
        }
        onClose={handleCloseModal}
        onToggleFitting={toggleFitting}
        onAcquireRTW={acquireRTW}
        onBookConsultation={handleBookFromModal}
      />

      <SelectionDrawer
        isOpen={drawerOpen}
        activeTab={drawerTab}
        onTabChange={(tab) => openDrawer(tab)}
        onClose={closeDrawer}
        fittingItems={fittingItems}
        onRemoveFitting={removeFitting}
        bagItems={bagItems}
        onUpdateBagQty={updateBagQty}
        onClearBag={clearBag}
        currency={currency}
        onProceedToSalon={() => navigate("/book-an-appointment")}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AtelierProvider>
        <AppShell />
      </AtelierProvider>
    </BrowserRouter>
  );
}
