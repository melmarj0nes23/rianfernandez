import React, { Suspense, lazy, useEffect } from "react";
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

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    const storageKey = "rf_chunk_reloaded";
    try {
      const mod = await factory();
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        // ignore storage errors
      }
      return mod;
    } catch (err) {
      try {
        if (!sessionStorage.getItem(storageKey)) {
          sessionStorage.setItem(storageKey, "1");
          window.location.reload();
        }
      } catch {
        // ignore storage errors
      }
      throw err;
    }
  });
}

const CollectionPage = lazyWithRetry(() => import("@/pages/CollectionPage"));
const BridalPage = lazyWithRetry(() => import("@/pages/BridalPage"));
const ProductDetailPage = lazyWithRetry(() => import("@/pages/ProductDetailPage"));
const ArchivePage = lazyWithRetry(() => import("@/pages/ArchivePage"));
const AtelierPage = lazyWithRetry(() => import("@/pages/AtelierPage"));
const FilmsPage = lazyWithRetry(() => import("@/pages/FilmsPage"));
const AppointmentPage = lazyWithRetry(() => import("@/pages/AppointmentPage"));
const PoliciesPage = lazyWithRetry(() => import("@/pages/PoliciesPage"));
const SearchPage = lazyWithRetry(() => import("@/pages/SearchPage"));
const NotFoundPage = lazyWithRetry(() => import("@/pages/NotFoundPage"));
const SignInPage = lazyWithRetry(() => import("@/pages/SignInPage"));
const SignUpPage = lazyWithRetry(() => import("@/pages/SignUpPage"));
const ProfilePage = lazyWithRetry(() => import("@/pages/ProfilePage"));
const AdminPage = lazyWithRetry(() => import("@/pages/AdminPage"));
import { Creation } from "@/data/collections";

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, search]);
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
      [
        "haute-couture",
        "bridal",
        "ready-to-wear",
        "crowned-couture",
        "atelier-archive",
      ].includes(segments[0])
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

  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <div
      className={`min-h-screen flex flex-col text-[#161412] ${
        isAdminRoute ? "bg-[#F6F5F3]" : "bg-[#FFFFFF]"
      }`}
    >
      <ScrollToTop />
      {!isAdminRoute && <Navbar />}

      <div className="flex-1">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/haute-couture"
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
            path="/haute-couture/:slug"
            element={
              <ProductDetailPage
                line="couture"
                basePath="/haute-couture"
                sectionLabel="Haute Couture"
              />
            }
          />
          <Route path="/bridal" element={<BridalPage />} />
          <Route
            path="/bridal/:slug"
            element={
              <ProductDetailPage
                line="bridal"
                basePath="/bridal"
                sectionLabel="Bridal"
              />
            }
          />
          <Route
            path="/ready-to-wear"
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
          <Route
            path="/ready-to-wear/:slug"
            element={
              <ProductDetailPage
                line="rtw"
                basePath="/ready-to-wear"
                sectionLabel="Ready-to-Wear"
              />
            }
          />
          <Route
            path="/atelier-archive"
            element={
              <CollectionPage
                line="archive"
                basePath="/atelier-archive"
                eyebrow="Past Collections & Archival Studies"
                title="Atelier Archive"
                description="Past-season couture, bespoke bridal studies, and rare atelier pieces preserved from earlier presentations."
              />
            }
          />
          <Route
            path="/atelier-archive/:slug"
            element={
              <ProductDetailPage
                line="archive"
                basePath="/atelier-archive"
                sectionLabel="Atelier Archive"
              />
            }
          />
          <Route path="/crowned-couture" element={<ArchivePage />} />
          <Route
            path="/crowned-couture/:slug"
            element={
              <ProductDetailPage
                line="all"
                basePath="/crowned-couture"
                sectionLabel="Crowned Couture"
              />
            }
          />
          <Route path="/atelier" element={<AtelierPage />} />
          <Route path="/films" element={<FilmsPage />} />
          <Route path="/book-an-appointment" element={<AppointmentPage />} />
          <Route path="/policies" element={<PoliciesPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin/*" element={<AdminPage />} />
          <Route
            path="/sso-callback"
            element={<AuthenticateWithRedirectCallback />}
          />
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>

      {!isAdminRoute && <Footer />}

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
