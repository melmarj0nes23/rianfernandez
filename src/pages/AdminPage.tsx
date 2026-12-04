import React, { useState, useEffect, useCallback } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useUser, useAuth } from "@clerk/react";
import { useAtelier } from "@/context/AtelierContext";
import CdnImageUploader from "@/components/CdnImageUploader";
import {
  AtelierFilm,
  Creation,
  LineCategory,
  SilhouetteMood,
  SilhouetteCut,
} from "@/data/collections";

type AdminTab =
  | "catalog"
  | "add-catalog"
  | "landing"
  | "bridal"
  | "house"
  | "films"
  | "inquiries"
  | "roles"
  | "newsletter";

interface AdminInquiry {
  id: string;
  kind: "appointment" | "acquisition";
  status: "new" | "contacted" | "scheduled" | "archived";
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  salon?: string;
  inquiryType?: string;
  preferredDate?: string;
  preferredTime?: string;
  notes?: string;
  currency?: string;
  subtotalUSD?: number;
  items?: Array<{
    id: string;
    title: string;
    line?: string;
    size?: string;
    quantity?: number;
  }>;
  createdAt: number;
}

interface ClerkAdminUser {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  role: string;
  createdAt: number;
}

export default function AdminPage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const {
    creations,
    addCreation,
    updateCreation,
    deleteCreation,
    films,
    addFilm,
    updateFilm,
    deleteFilm,
    landingConfig,
    updateLandingConfig,
    atelierConfig,
    updateAtelierConfig,
    archiveConfig,
    updateArchiveConfig,
    bridalConfig,
    updateBridalConfig,
    subscribers,
  } = useAtelier();

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const segment = pathname.replace(/^\/admin\/?/, "").split("/")[0];
  const validTabs: AdminTab[] = [
    "catalog",
    "add-catalog",
    "landing",
    "bridal",
    "house",
    "films",
    "inquiries",
    "roles",
    "newsletter",
  ];
  const activeTab: AdminTab = validTabs.includes(segment as AdminTab)
    ? (segment as AdminTab)
    : "catalog";

  // Catalog Form State
  const [editingCreationId, setEditingCreationId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [collection, setCollection] = useState("Atelier Haute Couture — 2026–2027");
  const [seasonYear, setSeasonYear] = useState("2026–2027");
  const [line, setLine] = useState<LineCategory>("couture");
  const [mood, setMood] = useState<SilhouetteMood>("Architectural");
  const [silhouetteCut, setSilhouetteCut] = useState<SilhouetteCut | "">("");
  const [image, setImage] = useState("/images/hero-couture.jpg");
  const [sideImage, setSideImage] = useState("");
  const [backImage, setBackImage] = useState("");
  const [detailImage, setDetailImage] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [craftsmanship, setCraftsmanship] = useState("");
  const [fabrication, setFabrication] = useState("");
  const [atelierHours, setAtelierHours] = useState("");
  const [priceUSD, setPriceUSD] = useState("");
  const [catalogNotice, setCatalogNotice] = useState("");
  const [catalogLineFilter, setCatalogLineFilter] = useState<
    "all" | LineCategory
  >("all");

  // Landing Config Draft
  const [draftLanding, setDraftLanding] = useState(landingConfig);
  const [landingNotice, setLandingNotice] = useState("");
  const [landingShowcaseTab, setLandingShowcaseTab] = useState<
    "rtw" | "couture" | "bridal" | "archive" | "crowned"
  >("rtw");

  // Atelier & Archive Draft
  const [draftAtelier, setDraftAtelier] = useState(atelierConfig);
  const [draftArchive, setDraftArchive] = useState(archiveConfig);
  const [houseNotice, setHouseNotice] = useState("");

  // Bridal Page Draft
  const [draftBridal, setDraftBridal] = useState(bridalConfig);
  const [bridalNotice, setBridalNotice] = useState("");
  const [bridalCutTab, setBridalCutTab] = useState<
    "Ballgown" | "Trumpet" | "A-Line" | "Column"
  >("Ballgown");

  // Films Form State
  const [editingFilmId, setEditingFilmId] = useState<string | null>(null);
  const [filmTitle, setFilmTitle] = useState("");
  const [filmChapter, setFilmChapter] = useState("Chapter IV · Runway Monograph");
  const [filmDuration, setFilmDuration] = useState("03:15");
  const [filmLocation, setFilmLocation] = useState("Manila · Pangasinan");
  const [filmVideoUrl, setFilmVideoUrl] = useState("");
  const [filmPoster, setFilmPoster] = useState("/images/hero-couture.jpg");
  const [filmSynopsis, setFilmSynopsis] = useState("");
  const [filmNotice, setFilmNotice] = useState("");

  // Confirmation Modal State
  const [confirmDialog, setConfirmDialog] = useState<{
    eyebrow: string;
    title: string;
    message: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
  } | null>(null);

  // Users & Roles State
  const [usersList, setUsersList] = useState<ClerkAdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersNotice, setUsersNotice] = useState("");

  // Newsletter State
  const [nlSubject, setNlSubject] = useState("Private Preview: 2026–2027 Haute Couture");
  const [nlHeadline, setNlHeadline] = useState("Sculpted in Light");
  const [nlBody, setNlBody] = useState(
    "You are cordially invited to preview the latest architectural bridal and couture creations from Rian Fernandez Atelier."
  );
  const [nlSending, setNlSending] = useState(false);
  const [nlNotice, setNlNotice] = useState("");

  // Inquiries Inbox
  const [inquiriesList, setInquiriesList] = useState<AdminInquiry[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiriesNotice, setInquiriesNotice] = useState("");
  const [inquiryFilter, setInquiryFilter] = useState<string>("all");

  const isAdmin =
    (user?.publicMetadata as { role?: string } | undefined)?.role === "admin";

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersNotice("");
    try {
      const token = await getToken();
      const res = await fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Cloudflare Pages Function unavailable locally.");
      }
      const data = await res.json();
      setUsersList(data.users || []);
    } catch {
      setUsersNotice(
        "User role management requires the Cloudflare Pages Function (/api/admin/users) with CLERK_SECRET_KEY configured in Cloudflare Pages."
      );
      if (user) {
        setUsersList([
          {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.primaryEmailAddress?.emailAddress || "",
            role: "admin",
            createdAt: Date.now(),
          },
        ]);
      }
    } finally {
      setUsersLoading(false);
    }
  }, [getToken, user]);

  const fetchInquiries = useCallback(async () => {
    setInquiriesLoading(true);
    setInquiriesNotice("");
    try {
      const token = await getToken();
      const res = await fetch("/api/admin/inquiries", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error("Cloudflare Pages Function unavailable locally.");
      }
      const data = await res.json();
      setInquiriesList(data.inquiries || []);
      if (data.connected === false) {
        setInquiriesNotice(
          "D1 database binding is not attached yet. Connect DB in Cloudflare Pages to store inquiries."
        );
      }
    } catch {
      setInquiriesNotice(
        "Client inquiries inbox requires the Cloudflare Pages Function (/api/admin/inquiries) with D1 binding."
      );
    } finally {
      setInquiriesLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (activeTab === "roles" && isAdmin) {
      fetchUsers();
    }
    if (activeTab === "inquiries" && isAdmin) {
      fetchInquiries();
    }
  }, [activeTab, isAdmin, fetchUsers, fetchInquiries]);

  if (!isLoaded) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="text-xs font-medium tracking-wide text-[#7D633A]">
          Verifying Atelier Credentials...
        </p>
      </main>
    );
  }

  if (!isSignedIn || !user) {
    return <Navigate to="/sign-in" replace />;
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="text-xs font-medium tracking-wide text-[#7D633A]">
          Restricted Area
        </p>
        <h1 className="mt-3 font-editorial text-4xl text-[#161412]">
          Atelier Administration Only
        </h1>
        <p className="mt-4 text-xs leading-relaxed text-[#4A443E]">
          This portal is reserved exclusively for Rian Fernandez Atelier
          administrators.
        </p>
        <Link
          to="/profile"
          className="mt-8 inline-block border-b border-[#161412] pb-1 text-xs font-medium tracking-wide text-[#161412] hover:text-[#7D633A]"
        >
          Return to Client Dossier
        </Link>
      </main>
    );
  }

  if (!validTabs.includes(segment as AdminTab)) {
    return <Navigate to="/admin/catalog" replace />;
  }

  const resetCreationForm = () => {
    setEditingCreationId(null);
    setTitle("");
    setSubtitle("");
    setCraftsmanship("");
    setFabrication("");
    setAtelierHours("");
    setSilhouetteCut("");
    setPriceUSD("");
    setImage("/images/hero-couture.jpg");
    setSideImage("");
    setBackImage("");
    setDetailImage("");
  };

  const handleStartEditCreation = (item: Creation) => {
    setEditingCreationId(item.id);
    setTitle(item.title);
    setCollection(item.collection);
    setSeasonYear(item.seasonYear);
    setLine(item.line);
    setMood(item.mood);
    setSilhouetteCut(item.silhouetteCut || item.bridalCut || "");
    setImage(item.image);
    setSideImage(item.sideImage || "");
    setBackImage(item.backImage || "");
    setDetailImage(item.detailImage || "");
    setSubtitle(item.subtitle);
    setCraftsmanship(item.craftsmanship);
    setFabrication(item.fabrication);
    setAtelierHours(item.atelierHours);
    setPriceUSD(item.priceUSD ? String(item.priceUSD) : "");
    setCatalogNotice("");
    navigate("/admin/add-catalog");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddCreation = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Creation = {
      id: editingCreationId || `rf-${Date.now()}`,
      title: title.trim(),
      collection: collection.trim(),
      seasonYear,
      line,
      mood,
      ...(silhouetteCut ? { silhouetteCut } : {}),
      image,
      ...(sideImage.trim() ? { sideImage: sideImage.trim() } : {}),
      ...(backImage.trim() ? { backImage: backImage.trim() } : {}),
      ...(detailImage.trim() ? { detailImage: detailImage.trim() } : {}),
      imagePosition: "object-top",
      subtitle: subtitle.trim(),
      craftsmanship: craftsmanship.trim(),
      fabrication: fabrication.trim(),
      atelierHours: atelierHours.trim(),
      ...(priceUSD && Number(priceUSD) > 0
        ? {
            priceUSD: Number(priceUSD),
            ...(line === "rtw"
              ? { sizes: ["XS", "S", "M", "L", "Made-to-Measure"] }
              : {}),
          }
        : {}),
      featuredBadge:
        line === "couture"
          ? "Haute Couture"
          : line === "bridal"
          ? silhouetteCut
            ? `Bridal ${silhouetteCut}`
            : "Bridal Couture"
          : line === "archive"
          ? "Atelier Archive"
          : "Ready-to-Wear",
    };

    setConfirmDialog({
      eyebrow: editingCreationId ? "Confirm Catalog Update" : "Confirm Catalog Publication",
      title: editingCreationId ? `Update "${payload.title}"?` : `Publish "${payload.title}"?`,
      message: editingCreationId
        ? `This will update "${payload.title}" across the live ${payload.line.toUpperCase()} catalog and sync to Cloudflare D1.`
        : `This will publish "${payload.title}" to the live ${payload.line.toUpperCase()} catalog and sync to Cloudflare D1.`,
      confirmLabel: editingCreationId ? "Confirm & Update" : "Confirm & Publish",
      onConfirm: () => {
        if (editingCreationId) {
          updateCreation(payload);
          setCatalogNotice(`"${payload.title}" updated.`);
        } else {
          addCreation(payload);
          setCatalogNotice(`"${payload.title}" added to live catalog.`);
        }
        resetCreationForm();
        setConfirmDialog(null);
        navigate("/admin/catalog");
      },
    });
  };

  const handleSaveLanding = (e: React.FormEvent) => {
    e.preventDefault();
    updateLandingConfig(draftLanding);
    setLandingNotice("Landing page copy updated live.");
  };

  const handleSaveHouse = (e: React.FormEvent) => {
    e.preventDefault();
    updateAtelierConfig(draftAtelier);
    updateArchiveConfig(draftArchive);
    setHouseNotice("Atelier & Crowned Couture pages updated live.");
  };

  const handleSaveBridal = (e: React.FormEvent) => {
    e.preventDefault();
    updateBridalConfig(draftBridal);
    setBridalNotice("Bridal showcase updated live.");
  };

  const handleToggleRole = async (targetUser: ClerkAdminUser) => {
    const nextRole = targetUser.role === "admin" ? "client" : "admin";
    try {
      const token = await getToken();
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId: targetUser.id, role: nextRole }),
      });
      if (!res.ok) throw new Error("Failed");
      setUsersList((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: nextRole } : u))
      );
      setUsersNotice(`Updated ${targetUser.email} to ${nextRole}.`);
    } catch {
      setUsersNotice(
        "Role updates require deploying to Cloudflare Pages with CLERK_SECRET_KEY set."
      );
    }
  };

  const handleSendNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNlSending(true);
    setNlNotice("");
    try {
      const token = await getToken();
      const res = await fetch("/api/admin/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: nlSubject,
          headline: nlHeadline,
          body: nlBody,
          recipients: subscribers,
        }),
      });
      if (!res.ok) throw new Error("Not deployed");
      setNlNotice(
        `Editorial dispatch sent to ${subscribers.length} Inner Circle subscriber(s).`
      );
    } catch {
      setNlNotice(
        `Dispatch staged for ${subscribers.length} subscriber(s). Configure RESEND_API_KEY in Cloudflare Pages to deliver live emails.`
      );
    } finally {
      setNlSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5F3] text-[#161412]">
      {/* Dedicated Sticky Admin Top Bar (no storefront currency/bag/footer clutter) */}
      <header className="sticky top-0 z-30 border-b border-[#161412]/12 bg-[#FFFFFF]">
        <div className="mx-auto flex h-14 max-w-[1480px] items-center justify-between gap-4 px-4 sm:h-16 sm:px-6 lg:px-12">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/catalog"
              className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#161412]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded bg-[#161412] text-xs font-semibold tracking-wider text-[#FFFFFF]">
                RF
              </span>
              <span>Atelier Admin</span>
            </Link>
            <span className="hidden rounded bg-[#F6F5F3] px-2 py-0.5 text-[11px] font-medium text-[#7D633A] sm:inline-block">
              House Portal
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="rounded-md border border-[#161412]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#161412] transition-colors hover:border-[#161412] hover:bg-[#F6F5F3]"
            >
              View Storefront ↗
            </Link>
            <Link
              to="/profile"
              className="hidden rounded-md border border-[#161412]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#4A443E] transition-colors hover:border-[#161412] hover:text-[#161412] sm:inline-block"
            >
              Client Dossier
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1480px] px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:px-12 lg:pt-10 lg:pb-20">
        {/* Admin Header */}
        <div className="border-b border-[#161412]/10 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7D633A]">
            Atelier Administration
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#161412] sm:text-3xl">
            House Management Portal
          </h1>
        </div>

      {/* Editorial Clean-URL Tabs (1-tap scrollable pills on mobile, wrapped tabs on desktop) */}
      {(() => {
        const isCatalogGroup =
          activeTab === "catalog" || activeTab === "add-catalog";
        const isPagesGroup =
          activeTab === "landing" ||
          activeTab === "bridal" ||
          activeTab === "house";
        const isClientsGroup =
          activeTab === "roles" || activeTab === "newsletter";

        const topTabs = [
          {
            id: "catalog-group",
            to: "/admin/catalog",
            label: `Catalog (${creations.length})`,
            active: isCatalogGroup,
          },
          {
            id: "pages-group",
            to: "/admin/landing",
            label: "Pages",
            active: isPagesGroup,
          },
          {
            id: "films-group",
            to: "/admin/films",
            label: `Films (${films.length})`,
            active: activeTab === "films",
          },
          {
            id: "inquiries-group",
            to: "/admin/inquiries",
            label: `Inquiries (${inquiriesList.length})`,
            active: activeTab === "inquiries",
          },
          {
            id: "clients-group",
            to: "/admin/roles",
            label: "Clients & Roles",
            active: isClientsGroup,
          },
        ] as const;

        return (
          <div className="mt-6 border-b border-[#161412]/10 pb-4 sm:mt-8 sm:pb-5">
            <nav
              aria-label="Admin sections"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0 md:flex-wrap md:gap-3 md:overflow-visible md:pb-0"
            >
              {topTabs.map((tab) => (
                <Link
                  key={tab.id}
                  to={tab.to}
                  className={`shrink-0 whitespace-nowrap px-4 py-2 text-xs font-medium tracking-wide transition-colors sm:px-5 sm:py-2.5 sm:text-[11px] ${
                    tab.active
                      ? "bg-[#161412] text-[#FFFFFF]"
                      : "border border-[#161412]/20 text-[#4A443E] hover:border-[#161412] hover:text-[#161412]"
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>

            {isPagesGroup && (
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#161412]/8 pt-3 md:mt-4 md:gap-6 md:pt-4">
                <span className="text-xs font-medium tracking-wide text-[#7D633A]">
                  Page Editor:
                </span>
                {(
                  [
                    { id: "landing", to: "/admin/landing", label: "Landing Page" },
                    { id: "bridal", to: "/admin/bridal", label: "Bridal Showcase" },
                    { id: "house", to: "/admin/house", label: "Atelier & Crowned Couture" },
                  ] as const
                ).map((sub) => (
                  <Link
                    key={sub.id}
                    to={sub.to}
                    className={`text-xs tracking-[0.12em] transition-colors ${
                      activeTab === sub.id
                        ? "font-medium text-[#161412] underline decoration-[#7D633A] underline-offset-8"
                        : "text-[#4A443E] hover:text-[#161412]"
                    }`}
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            )}

            {isClientsGroup && (
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#161412]/8 pt-3 md:mt-4 md:gap-6 md:pt-4">
                <span className="text-xs font-medium tracking-wide text-[#7D633A]">
                  Client Operations:
                </span>
                {(
                  [
                    { id: "roles", to: "/admin/roles", label: "Users & Roles" },
                    {
                      id: "newsletter",
                      to: "/admin/newsletter",
                      label: `Newsletter (${subscribers.length})`,
                    },
                  ] as const
                ).map((sub) => (
                  <Link
                    key={sub.id}
                    to={sub.to}
                    className={`text-xs tracking-[0.12em] transition-colors ${
                      activeTab === sub.id
                        ? "font-medium text-[#161412] underline decoration-[#7D633A] underline-offset-8"
                        : "text-[#4A443E] hover:text-[#161412]"
                    }`}
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB 1B: ADD / EDIT CATALOG CREATION */}
      {activeTab === "add-catalog" && (
        <div className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <Link
              to="/admin/catalog"
              className="text-xs font-medium tracking-wide text-[#4A443E] underline underline-offset-4 hover:text-[#161412]"
            >
              ← Back to Active Catalog
            </Link>
          </div>
          <form
            onSubmit={handleAddCreation}
            className="-mx-4 space-y-8 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-10"
          >
            <div className="flex items-center justify-between border-b border-[#161412]/10 pb-4">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                  Collection Studio
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161412]">
                  {editingCreationId ? "Edit Creation" : "Add New Creation"}
                </h2>
              </div>
              {editingCreationId && (
                <button
                  type="button"
                  onClick={resetCreationForm}
                  className="text-xs font-medium tracking-wide text-[#4A443E] underline underline-offset-4 hover:text-[#161412]"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Creation Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Celeste Crystal Column"
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none focus:border-[#A6895B]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Line
                    </label>
                    <select
                      value={line}
                      onChange={(e) => setLine(e.target.value as LineCategory)}
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    >
                      <option value="couture">Haute Couture</option>
                      <option value="bridal">Bridal Couture</option>
                      <option value="rtw">Ready-to-Wear</option>
                      <option value="archive">Atelier Archive</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Silhouette Mood
                    </label>
                    <select
                      value={mood}
                      onChange={(e) => setMood(e.target.value as SilhouetteMood)}
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    >
                      <option value="Architectural">Architectural</option>
                      <option value="Romantic">Romantic</option>
                      <option value="Beaded">Beaded</option>
                      <option value="Minimalist">Minimalist</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Silhouette Cut
                    </label>
                    <select
                      value={silhouetteCut}
                      onChange={(e) =>
                        setSilhouetteCut(e.target.value as SilhouetteCut | "")
                      }
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    >
                      <option value="">Unspecified</option>
                      <option value="Ballgown">Ballgown</option>
                      <option value="Trumpet">Trumpet</option>
                      <option value="A-Line">A-Line</option>
                      <option value="Column">Column</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Season
                    </label>
                    <input
                      type="text"
                      value={seasonYear}
                      onChange={(e) => setSeasonYear(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Price (USD){" "}
                      <span className="font-normal text-[#4A443E]/75">
                        (Optional — blank = Inquiry)
                      </span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={priceUSD}
                      onChange={(e) => setPriceUSD(e.target.value)}
                      placeholder="e.g. 1650"
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none focus:border-[#7D633A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    required
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Hand-beaded silk tulle silhouette"
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Craftsmanship Notes
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={craftsmanship}
                    onChange={(e) => setCraftsmanship(e.target.value)}
                    placeholder="Describe embroidery, draping, and Swarovski lattice..."
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] p-3 text-sm text-[#161412] leading-relaxed outline-none focus:border-[#A6895B]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Fabrication{" "}
                      <span className="font-normal text-[#4A443E]/75">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={fabrication}
                      onChange={(e) => setFabrication(e.target.value)}
                      placeholder="e.g. Silk gazar, hand-sewn beadwork"
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none focus:border-[#7D633A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Atelier Hours{" "}
                      <span className="font-normal text-[#4A443E]/75">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={atelierHours}
                      onChange={(e) => setAtelierHours(e.target.value)}
                      placeholder="e.g. 240 Atelier Hours"
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none focus:border-[#7D633A]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 lg:col-span-6">
                <p className="text-xs font-medium tracking-wide text-[#4A443E]">
                  Creation Photography (Atelier CDN)
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <CdnImageUploader
                    label="Front View (Primary Cover)"
                    value={image}
                    onChange={setImage}
                    slugHint={`${title || line}-front`}
                  />
                  <CdnImageUploader
                    label="Side View (Optional)"
                    value={sideImage}
                    onChange={setSideImage}
                    slugHint={`${title || line}-side`}
                  />
                  <CdnImageUploader
                    label="Back View (Optional)"
                    value={backImage}
                    onChange={setBackImage}
                    slugHint={`${title || line}-back`}
                  />
                  <CdnImageUploader
                    label="Beadwork Detail (Optional)"
                    value={detailImage}
                    onChange={setDetailImage}
                    slugHint={`${title || line}-detail`}
                  />
                </div>
              </div>
            </div>

            {catalogNotice && (
              <p className="text-xs text-[#A6895B]">{catalogNotice}</p>
            )}

            <div className="flex justify-end border-t border-[#161412]/10 pt-5">
              <button
                type="submit"
                className="w-full bg-[#161412] px-10 py-3.5 text-xs font-medium tracking-wide text-[#FFFFFF] hover:bg-[#A6895B] sm:w-auto"
              >
                {editingCreationId ? "Update Creation" : "Publish to Catalog"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 1: ACTIVE CATALOG LIST */}
      {activeTab === "catalog" && (
        <div className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#161412]/10 pb-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                Published Collection Pieces
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161412]">
                Active Catalog ({creations.length})
              </h2>
            </div>

            <Link
              to="/admin/add-catalog"
              onClick={() => {
                if (editingCreationId) resetCreationForm();
              }}
              className="bg-[#161412] px-6 py-3 text-xs font-medium tracking-wide text-[#FFFFFF] transition-colors hover:bg-[#7D633A]"
            >
              + Add Catalog
            </Link>
          </div>

          {/* Category Filter Tabs (1-tap scrollable on mobile) */}
          {(() => {
            const lineTabs: { id: "all" | LineCategory; label: string }[] = [
              { id: "all", label: "All" },
              { id: "couture", label: "Haute Couture" },
              { id: "bridal", label: "Bridal Couture" },
              { id: "rtw", label: "Ready-to-Wear" },
              { id: "archive", label: "Atelier Archive" },
            ];
            const filteredCreations =
              catalogLineFilter === "all"
                ? creations
                : creations.filter((c) => c.line === catalogLineFilter);

            return (
              <>
                <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                  {lineTabs.map((lt) => {
                    const count =
                      lt.id === "all"
                        ? creations.length
                        : creations.filter((c) => c.line === lt.id).length;
                    return (
                      <button
                        key={lt.id}
                        type="button"
                        onClick={() => setCatalogLineFilter(lt.id)}
                        className={`shrink-0 whitespace-nowrap rounded border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          catalogLineFilter === lt.id
                            ? "border-[#161412] bg-[#161412] text-[#FFFFFF]"
                            : "border-[#161412]/20 bg-[#FFFFFF] text-[#4A443E] hover:border-[#161412] hover:text-[#161412]"
                        }`}
                      >
                        {lt.label} ({count})
                      </button>
                    );
                  })}
                </div>

                {catalogNotice && (
                  <p className="border border-[#7D633A]/30 bg-[#FFFFFF] px-4 py-3 text-xs text-[#4A443E]">
                    {catalogNotice}
                  </p>
                )}

                {filteredCreations.length === 0 ? (
                  <div className="-mx-4 border-y border-[#161412]/10 bg-[#FFFFFF] px-4 py-12 text-center sm:mx-0 sm:rounded-md sm:border">
                    <p className="text-sm text-[#4A443E]">
                      No creations in this category yet.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#161412]/10 border-y border-[#161412]/10 bg-[#FFFFFF] sm:rounded-md sm:border">
                    {filteredCreations.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-16 w-12 shrink-0 rounded bg-[#F6F5F3] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                              {item.line.toUpperCase()} · {item.seasonYear}
                            </p>
                            <h3 className="truncate text-base font-semibold text-[#161412]">
                              {item.title}
                            </h3>
                            <p className="truncate text-xs text-[#4A443E]">{item.subtitle}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 self-start sm:self-center">
                          <button
                            type="button"
                            onClick={() => handleStartEditCreation(item)}
                            className="text-xs font-medium tracking-wide text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDialog({
                                eyebrow: "Confirm Removal",
                                title: `Remove "${item.title}"?`,
                                message:
                                  "This creation will be permanently removed from the live catalog and Cloudflare D1.",
                                confirmLabel: "Remove Creation",
                                destructive: true,
                                onConfirm: () => {
                                  deleteCreation(item.id);
                                  if (editingCreationId === item.id) {
                                    resetCreationForm();
                                  }
                                  setCatalogNotice(`"${item.title}" removed.`);
                                  setConfirmDialog(null);
                                },
                              })
                            }
                            className="text-xs font-medium tracking-wide text-[#9E3B33] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* TAB 2: LANDING PAGE EDITOR (HERO, CATEGORY SHOWCASES, INVITATION) */}
      {activeTab === "landing" && (
        <form onSubmit={handleSaveLanding} className="mt-10 space-y-10">
          {/* 1. Hero Section */}
          <div className="-mx-4 grid grid-cols-1 gap-8 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-9 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="border-b border-[#161412]/10 pb-4">
                <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                  Above the Fold
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161412]">
                  Hero Section
                </h2>
              </div>

              <div>
                <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                  Hero Eyebrow
                </label>
                <input
                  type="text"
                  value={draftLanding.heroEyebrow}
                  onChange={(e) =>
                    setDraftLanding({ ...draftLanding, heroEyebrow: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={draftLanding.heroTitle}
                    onChange={(e) =>
                      setDraftLanding({ ...draftLanding, heroTitle: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Hero Italic Line
                  </label>
                  <input
                    type="text"
                    value={draftLanding.heroSubtitle}
                    onChange={(e) =>
                      setDraftLanding({
                        ...draftLanding,
                        heroSubtitle: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] italic outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                Hero Section Cover
              </p>
              <CdnImageUploader
                label="Main Hero Banner"
                value={draftLanding.heroImage}
                onChange={(url) =>
                  setDraftLanding({ ...draftLanding, heroImage: url })
                }
                slugHint="hero-cover"
              />
            </div>
          </div>

          {/* 2. Tabbed Showcase Cards (3 Desktop Frames; + 4th Mobile 2x2 Frame for Couture & Archive) */}
          {(() => {
            const tabLabels = {
              rtw: {
                name: "Ready-to-Wear",
                cards: ["Evening Columns", "Atelier Tailoring", "Civil & Reception"],
                defaults: [
                  draftLanding.rtwCoverImage || "/images/hero-couture.jpg",
                  "/images/bridal-editorial.jpg",
                  "/images/pageant-crown.jpg",
                ],
              },
              couture: {
                name: "Haute Couture",
                cards: ["Architectural", "Crystal Lattice", "Atelier Silhouette", "Mobile 2×2 (Frame 4)"],
                defaults: [
                  draftLanding.coutureCoverImage || "/images/hero-couture.jpg",
                  "/images/pageant-crown.jpg",
                  "/images/bridal-editorial.jpg",
                  "/images/hero-couture.jpg",
                ],
              },
              bridal: {
                name: "Bridal Couture",
                cards: ["Ballgown & Cathedral", "Trumpet & Sculpted", "Bespoke Fittings"],
                defaults: [
                  draftLanding.bridalCoverImage || "/images/bridal-editorial.jpg",
                  "/images/hero-couture.jpg",
                  "/images/pageant-crown.jpg",
                ],
              },
              archive: {
                name: "Atelier Archive",
                cards: ["Past Couture Study", "Archival Bridal Edition", "Capsule Presentation", "Mobile 2×2 (Frame 4)"],
                defaults: [
                  "/images/hero-couture.jpg",
                  "/images/bridal-editorial.jpg",
                  "/images/pageant-crown.jpg",
                  "/images/hero-couture.jpg",
                ],
              },
              crowned: {
                name: "Crowned Atelier",
                cards: ["Crowned Highlight", "Stage Heritage", "Editorial Portrait"],
                defaults: [
                  draftLanding.crownCoverImage || "/images/pageant-crown.jpg",
                  "/images/hero-couture.jpg",
                  "/images/bridal-editorial.jpg",
                ],
              },
            } as const;

            const activeMeta = tabLabels[landingShowcaseTab];
            const frameCount = activeMeta.cards.length;
            const currentTabImages =
              draftLanding.showcaseImages?.[landingShowcaseTab] || [
                ...activeMeta.defaults,
              ];

            const updateShowcaseImage = (idx: number, url: string) => {
              const nextArr = [...currentTabImages].slice(0, frameCount);
              while (nextArr.length < frameCount) {
                nextArr.push(activeMeta.defaults[nextArr.length]);
              }
              nextArr[idx] = url;
              setDraftLanding({
                ...draftLanding,
                ...(idx === 0 && landingShowcaseTab === "rtw" ? { rtwCoverImage: url } : {}),
                ...(idx === 0 && landingShowcaseTab === "couture" ? { coutureCoverImage: url } : {}),
                ...(idx === 0 && landingShowcaseTab === "bridal" ? { bridalCoverImage: url } : {}),
                ...(idx === 0 && landingShowcaseTab === "crowned" ? { crownCoverImage: url } : {}),
                showcaseImages: {
                  rtw: (draftLanding.showcaseImages?.rtw || [...tabLabels.rtw.defaults]).slice(0, 3),
                  couture: (draftLanding.showcaseImages?.couture || [...tabLabels.couture.defaults]).slice(0, 4),
                  bridal: (draftLanding.showcaseImages?.bridal || [...tabLabels.bridal.defaults]).slice(0, 3),
                  archive: (draftLanding.showcaseImages?.archive || [...tabLabels.archive.defaults]).slice(0, 4),
                  crowned: (draftLanding.showcaseImages?.crowned || [...tabLabels.crowned.defaults]).slice(0, 3),
                  [landingShowcaseTab]: nextArr,
                },
              });
            };

            return (
              <div className="-mx-4 space-y-6 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-9">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#161412]/10 pb-4">
                  <div>
                    <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                      Landing Lookbook Bands ({frameCount} Frames)
                    </p>
                    <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#161412]">
                      Category Lookbook Fallbacks
                    </h3>
                    <p className="mt-1 text-xs text-[#4A443E]">
                      Published catalog creations appear first on the Landing Page; these frames fill remaining desktop slots (plus the 4th mobile 2×2 tile for Haute Couture &amp; Atelier Archive).
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(["rtw", "couture", "bridal", "archive", "crowned"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setLandingShowcaseTab(t)}
                        className={`border px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                          landingShowcaseTab === t
                            ? "border-[#161412] bg-[#161412] text-[#FFFFFF]"
                            : "border-[#161412]/20 text-[#4A443E] hover:border-[#161412]"
                        }`}
                      >
                        {tabLabels[t].name}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`grid grid-cols-1 gap-4 ${
                    frameCount === 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"
                  }`}
                >
                  {activeMeta.cards.map((cardLabel, idx) => (
                    <CdnImageUploader
                      key={`${landingShowcaseTab}-${idx}`}
                      label={`${activeMeta.name} · Frame ${idx + 1}: ${cardLabel}`}
                      value={currentTabImages[idx] || activeMeta.defaults[idx]}
                      slugHint={`landing-${landingShowcaseTab}-${idx + 1}`}
                      onChange={(url) => updateShowcaseImage(idx, url)}
                    />
                  ))}
                </div>
              </div>
            );
          })()}

          {/* 3. Private Atelier Invitation Section */}
          <div className="-mx-4 space-y-6 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-9">
            <div className="border-b border-[#161412]/10 pb-4">
              <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                Bottom Consultation Band
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161412]">
                Atelier Invitation
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                  Atelier Invitation Headline
                </label>
                <input
                  type="text"
                  value={
                    draftLanding.consultationsTitle === "Alcala · Makati · Worldwide"
                      ? "By Private Appointment,"
                      : draftLanding.consultationsTitle
                  }
                  onChange={(e) =>
                    setDraftLanding({
                      ...draftLanding,
                      consultationsTitle: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                  Atelier Invitation Italic Line
                </label>
                <input
                  type="text"
                  value={
                    draftLanding.consultationsHighlight === "Enter the Private Atelier"
                      ? "Step Inside the Atelier."
                      : draftLanding.consultationsHighlight
                  }
                  onChange={(e) =>
                    setDraftLanding({
                      ...draftLanding,
                      consultationsHighlight: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] italic outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                Atelier Invitation Copy
              </label>
              <textarea
                rows={3}
                value={draftLanding.consultationsBody}
                onChange={(e) =>
                  setDraftLanding({
                    ...draftLanding,
                    consultationsBody: e.target.value,
                  })
                }
                className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] p-3 text-sm text-[#161412] outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {landingNotice ? (
              <p className="text-xs text-[#7D633A]">{landingNotice}</p>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="bg-[#161412] px-10 py-4 text-xs font-medium tracking-wide text-[#FFFFFF] hover:bg-[#7D633A]"
            >
              Publish Landing Changes
            </button>
          </div>
        </form>
      )}

      {/* TAB 2A: BRIDAL SHOWCASE EDITOR */}
      {activeTab === "bridal" && (
        <form onSubmit={handleSaveBridal} className="mt-10 space-y-10">
          <div className="-mx-4 grid grid-cols-1 gap-8 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-9 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="border-b border-[#161412]/10 pb-4">
                <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                  /bridal
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161412]">
                  Bridal Hero &amp; Appointment Band
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Hero Eyebrow
                  </label>
                  <input
                    type="text"
                    value={draftBridal.eyebrow}
                    onChange={(e) =>
                      setDraftBridal({ ...draftBridal, eyebrow: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Hero Title
                  </label>
                  <input
                    type="text"
                    value={draftBridal.title}
                    onChange={(e) =>
                      setDraftBridal({ ...draftBridal, title: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                  Hero Italic Subtitle
                </label>
                <textarea
                  rows={2}
                  value={draftBridal.subtitle}
                  onChange={(e) =>
                    setDraftBridal({ ...draftBridal, subtitle: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] p-3 text-sm text-[#161412] italic outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Bottom Eyebrow
                  </label>
                  <input
                    type="text"
                    value={draftBridal.bottomEyebrow}
                    onChange={(e) =>
                      setDraftBridal({
                        ...draftBridal,
                        bottomEyebrow: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Bottom Headline
                  </label>
                  <input
                    type="text"
                    value={draftBridal.bottomTitle}
                    onChange={(e) =>
                      setDraftBridal({
                        ...draftBridal,
                        bottomTitle: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                  Bottom Copy
                </label>
                <textarea
                  rows={2}
                  value={draftBridal.bottomBody}
                  onChange={(e) =>
                    setDraftBridal({ ...draftBridal, bottomBody: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] p-3 text-sm text-[#161412] outline-none"
                />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                Bridal Hero Banner
              </p>
              <CdnImageUploader
                label="Main Bridal Hero"
                value={draftBridal.heroImage}
                slugHint="bridal-hero"
                onChange={(url) =>
                  setDraftBridal({ ...draftBridal, heroImage: url })
                }
              />
            </div>
          </div>

          <div className="-mx-4 space-y-6 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-9">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#161412]/10 pb-4">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                  Lookbook Strip Fallbacks (4 Photos per Cut)
                </p>
                <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#161412]">
                  {bridalCutTab} Silhouette Lookbook
                </h3>
                <p className="mt-1 text-xs text-[#4A443E]">
                  Published Bridal Couture catalog items matching each cut appear first; these 4 slots fill any remaining frames.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(["Ballgown", "Trumpet", "A-Line", "Column"] as const).map(
                  (cut) => (
                    <button
                      key={cut}
                      type="button"
                      onClick={() => setBridalCutTab(cut)}
                      className={`border px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                        bridalCutTab === cut
                          ? "border-[#161412] bg-[#161412] text-[#FFFFFF]"
                          : "border-[#161412]/20 text-[#4A443E] hover:border-[#161412]"
                      }`}
                    >
                      {cut}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[0, 1, 2, 3].map((idx) => (
                <CdnImageUploader
                  key={`${bridalCutTab}-${idx}`}
                  label={`${bridalCutTab} · Look ${idx + 1}`}
                  value={draftBridal.cutImages?.[bridalCutTab]?.[idx] || ""}
                  slugHint={`bridal-${bridalCutTab.toLowerCase()}-${idx + 1}`}
                  onChange={(url) => {
                    const currentCutArr = [
                      ...(draftBridal.cutImages?.[bridalCutTab] || [
                        "/images/bridal-editorial.jpg",
                        "/images/hero-couture.jpg",
                        "/images/pageant-crown.jpg",
                        "/images/bridal-editorial.jpg",
                      ]),
                    ];
                    currentCutArr[idx] = url;
                    setDraftBridal({
                      ...draftBridal,
                      cutImages: {
                        ...draftBridal.cutImages,
                        [bridalCutTab]: currentCutArr,
                      },
                    });
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {bridalNotice ? (
              <p className="text-xs text-[#7D633A]">{bridalNotice}</p>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="bg-[#161412] px-10 py-4 text-xs font-medium tracking-wide text-[#FFFFFF] hover:bg-[#7D633A]"
            >
              Publish Bridal Page Changes
            </button>
          </div>
        </form>
      )}

      {/* TAB 2B: ATELIER & COUTURE ARCHIVE EDITOR */}
      {activeTab === "house" && (
        <form onSubmit={handleSaveHouse} className="mt-10 space-y-10">
          {/* Section A: The Atelier & Heritage (/atelier) */}
          <div className="-mx-4 space-y-6 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-9">
            <div className="border-b border-[#161412]/10 pb-4">
              <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                /atelier
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161412]">
                The Atelier &amp; Heritage
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Eyebrow
                    </label>
                    <input
                      type="text"
                      value={draftAtelier.eyebrow}
                      onChange={(e) =>
                        setDraftAtelier({ ...draftAtelier, eyebrow: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Headline
                    </label>
                    <input
                      type="text"
                      value={draftAtelier.headline}
                      onChange={(e) =>
                        setDraftAtelier({ ...draftAtelier, headline: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Heritage Paragraph 1
                  </label>
                  <textarea
                    rows={3}
                    value={draftAtelier.paragraph1}
                    onChange={(e) =>
                      setDraftAtelier({ ...draftAtelier, paragraph1: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] p-3 text-sm text-[#161412] leading-relaxed outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Heritage Paragraph 2
                  </label>
                  <textarea
                    rows={2}
                    value={draftAtelier.paragraph2}
                    onChange={(e) =>
                      setDraftAtelier({ ...draftAtelier, paragraph2: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] p-3 text-sm text-[#161412] leading-relaxed outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {draftAtelier.stats.map((st, idx) => (
                    <div key={idx} className="space-y-2 border border-[#161412]/10 bg-[#FFFFFF] p-3">
                      <input
                        type="text"
                        value={st.value}
                        onChange={(e) => {
                          const nextStats = [...draftAtelier.stats];
                          nextStats[idx] = { ...nextStats[idx], value: e.target.value };
                          setDraftAtelier({ ...draftAtelier, stats: nextStats });
                        }}
                        placeholder="Value"
                        className="w-full border-b border-[#161412]/20 bg-transparent py-1 text-base font-semibold outline-none"
                      />
                      <input
                        type="text"
                        value={st.label}
                        onChange={(e) => {
                          const nextStats = [...draftAtelier.stats];
                          nextStats[idx] = { ...nextStats[idx], label: e.target.value };
                          setDraftAtelier({ ...draftAtelier, stats: nextStats });
                        }}
                        placeholder="Label"
                        className="w-full bg-transparent text-xs font-medium tracking-wide text-[#4A443E] outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Press &amp; Runway Outlets (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={draftAtelier.pressOutlets.join(", ")}
                    onChange={(e) =>
                      setDraftAtelier({
                        ...draftAtelier,
                        pressOutlets: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                  Heritage Portrait
                </p>
                <CdnImageUploader
                  label="Atelier Heritage Photo"
                  value={draftAtelier.image}
                  slugHint="atelier-heritage"
                  onChange={(url) =>
                    setDraftAtelier({ ...draftAtelier, image: url })
                  }
                />
              </div>
            </div>
          </div>

          {/* Section B: Crowned Couture (/crowned-couture) */}
          <div className="-mx-4 space-y-6 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-9">
            <div className="border-b border-[#161412]/10 pb-4">
              <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                /crowned-couture · Note: Archival Creations grid pulls from Catalog where Season ≠ 2026–2027
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161412]">
                Crowned Couture
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Eyebrow
                    </label>
                    <input
                      type="text"
                      value={draftArchive.eyebrow}
                      onChange={(e) =>
                        setDraftArchive({ ...draftArchive, eyebrow: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                      Archive Title
                    </label>
                    <input
                      type="text"
                      value={draftArchive.title}
                      onChange={(e) =>
                        setDraftArchive({ ...draftArchive, title: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                    Archive Intro Description
                  </label>
                  <textarea
                    rows={2}
                    value={draftArchive.description}
                    onChange={(e) =>
                      setDraftArchive({
                        ...draftArchive,
                        description: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] p-3 text-sm text-[#161412] leading-relaxed outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4 lg:col-span-5">
                <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                  Archive Feature Portrait
                </p>
                <CdnImageUploader
                  label="Archive Cover Photo"
                  value={draftArchive.coverImage}
                  slugHint="archive-cover"
                  onChange={(url) =>
                    setDraftArchive({ ...draftArchive, coverImage: url })
                  }
                />
              </div>
            </div>

            {/* Milestones Editor */}
            <div className="border-t border-[#161412]/10 pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold tracking-tight text-[#161412]">
                  Archive Milestones ({draftArchive.milestones.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setDraftArchive({
                      ...draftArchive,
                      milestones: [
                        ...draftArchive.milestones,
                        {
                          year: "2026",
                          title: "New Milestone",
                          subtitle: "Runway or Pageant Distinction",
                          description: "Describe the archival highlight...",
                          location: "Manila",
                        },
                      ],
                    })
                  }
                  className="border border-[#161412]/25 px-4 py-2 text-xs font-medium tracking-wide text-[#161412] hover:border-[#7D633A]"
                >
                  + Add Milestone
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {draftArchive.milestones.map((m, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 border border-[#161412]/12 bg-[#FFFFFF] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium tracking-wide text-[#7D633A]">
                        Milestone #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftArchive({
                            ...draftArchive,
                            milestones: draftArchive.milestones.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-xs font-medium tracking-wide text-[#9E3B33] hover:underline"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={m.year}
                        onChange={(e) => {
                          const next = [...draftArchive.milestones];
                          next[idx] = { ...next[idx], year: e.target.value };
                          setDraftArchive({ ...draftArchive, milestones: next });
                        }}
                        placeholder="Year (e.g. 2024)"
                        className="border-b border-[#161412]/20 bg-transparent py-1 text-xs outline-none"
                      />
                      <input
                        type="text"
                        value={m.location}
                        onChange={(e) => {
                          const next = [...draftArchive.milestones];
                          next[idx] = { ...next[idx], location: e.target.value };
                          setDraftArchive({ ...draftArchive, milestones: next });
                        }}
                        placeholder="Location"
                        className="border-b border-[#161412]/20 bg-transparent py-1 text-xs outline-none"
                      />
                    </div>

                    <input
                      type="text"
                      value={m.title}
                      onChange={(e) => {
                        const next = [...draftArchive.milestones];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setDraftArchive({ ...draftArchive, milestones: next });
                      }}
                      placeholder="Milestone Title"
                      className="w-full border-b border-[#161412]/20 bg-transparent py-1 font-editorial text-lg outline-none"
                    />

                    <input
                      type="text"
                      value={m.subtitle}
                      onChange={(e) => {
                        const next = [...draftArchive.milestones];
                        next[idx] = { ...next[idx], subtitle: e.target.value };
                        setDraftArchive({ ...draftArchive, milestones: next });
                      }}
                      placeholder="Subtitle"
                      className="w-full border-b border-[#161412]/20 bg-transparent py-1 text-xs outline-none"
                    />

                    <textarea
                      rows={2}
                      value={m.description}
                      onChange={(e) => {
                        const next = [...draftArchive.milestones];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setDraftArchive({ ...draftArchive, milestones: next });
                      }}
                      placeholder="Description"
                      className="w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                    />

                    <CdnImageUploader
                      label="Milestone Photo (Optional)"
                      value={m.image || ""}
                      slugHint={`milestone-${idx + 1}`}
                      onChange={(url) => {
                        const next = [...draftArchive.milestones];
                        next[idx] = { ...next[idx], image: url };
                        setDraftArchive({ ...draftArchive, milestones: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {houseNotice ? (
              <p className="text-xs text-[#7D633A]">{houseNotice}</p>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="bg-[#161412] px-10 py-4 text-xs font-medium tracking-wide text-[#FFFFFF] hover:bg-[#7D633A]"
            >
              Publish Atelier &amp; Archive Changes
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: ATELIER FILMS MANAGER */}
      {activeTab === "films" && (
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const payload: AtelierFilm = {
                id: editingFilmId || `film-${Date.now()}`,
                title: filmTitle.trim(),
                chapter: filmChapter.trim(),
                duration: filmDuration.trim(),
                location: filmLocation.trim(),
                synopsis: filmSynopsis.trim(),
                posterImage: filmPoster,
                videoUrl: filmVideoUrl.trim(),
              };
              if (editingFilmId) {
                updateFilm(payload);
                setFilmNotice(`"${payload.title}" updated.`);
              } else {
                addFilm(payload);
                setFilmNotice(`"${payload.title}" published to Atelier Films.`);
              }
              setEditingFilmId(null);
              setFilmTitle("");
              setFilmVideoUrl("");
              setFilmSynopsis("");
            }}
            className="-mx-4 space-y-5 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-9 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-tight text-[#161412]">
                {editingFilmId ? "Edit Film Post" : "Publish New Film"}
              </h2>
              {editingFilmId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingFilmId(null);
                    setFilmTitle("");
                    setFilmVideoUrl("");
                    setFilmSynopsis("");
                  }}
                  className="text-xs font-medium tracking-wide text-[#4A443E] underline underline-offset-4 hover:text-[#161412]"
                >
                  Cancel
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                Film Title
              </label>
              <input
                type="text"
                required
                value={filmTitle}
                onChange={(e) => setFilmTitle(e.target.value)}
                placeholder="e.g. La Couronne — Runway Presentation"
                className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none focus:border-[#7D633A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                Video URL (Vimeo, YouTube, or MP4)
              </label>
              <input
                type="url"
                required
                value={filmVideoUrl}
                onChange={(e) => setFilmVideoUrl(e.target.value)}
                placeholder="https://vimeo.com/... or https://youtube.com/watch?v=..."
                className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none focus:border-[#7D633A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                  Chapter
                </label>
                <input
                  type="text"
                  value={filmChapter}
                  onChange={(e) => setFilmChapter(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                  Duration
                </label>
                <input
                  type="text"
                  value={filmDuration}
                  onChange={(e) => setFilmDuration(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                Location
              </label>
              <input
                type="text"
                value={filmLocation}
                onChange={(e) => setFilmLocation(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
              />
            </div>

            <CdnImageUploader
              label="Film Poster Cover"
              value={filmPoster}
              onChange={setFilmPoster}
              slugHint={filmTitle || "atelier-film"}
            />

            <div>
              <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                Synopsis
              </label>
              <textarea
                rows={2}
                required
                value={filmSynopsis}
                onChange={(e) => setFilmSynopsis(e.target.value)}
                placeholder="Brief editorial description of the runway or atelier film..."
                className="mt-1.5 w-full border border-[#161412]/20 bg-transparent p-2.5 text-xs outline-none focus:border-[#7D633A]"
              />
            </div>

            {filmNotice && (
              <p className="text-xs text-[#7D633A]">{filmNotice}</p>
            )}

            <button
              type="submit"
              className="w-full bg-[#161412] py-3.5 text-xs font-medium tracking-wide text-[#FFFFFF] hover:bg-[#7D633A]"
            >
              {editingFilmId ? "Update Film Post" : "Publish Film Post"}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-[#161412]">
              Published Films ({films.length})
            </h2>
            <div className="divide-y divide-[#161412]/10 border-y border-[#161412]/10">
              {films.map((film) => (
                <div
                  key={film.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <img
                      src={film.posterImage}
                      alt={film.title}
                      className="h-14 w-20 shrink-0 object-cover bg-[#FFFFFF]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                        {film.chapter} · {film.duration}
                      </p>
                      <h3 className="truncate text-base font-semibold text-[#161412]">
                        {film.title}
                      </h3>
                      <p className="truncate text-xs text-[#4A443E]">
                        {film.videoUrl ? film.videoUrl : "No video URL attached yet"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 self-start sm:self-center">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFilmId(film.id);
                        setFilmTitle(film.title);
                        setFilmChapter(film.chapter);
                        setFilmDuration(film.duration);
                        setFilmLocation(film.location);
                        setFilmPoster(film.posterImage);
                        setFilmVideoUrl(film.videoUrl || "");
                        setFilmSynopsis(film.synopsis);
                        setFilmNotice("");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="text-xs font-medium tracking-wide text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFilm(film.id)}
                      className="text-xs font-medium tracking-wide text-[#9E3B33] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: USERS & ROLES */}
      {activeTab === "roles" && (
        <div className="-mx-4 mt-10 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-8">
          <div className="flex items-center justify-between border-b border-[#161412]/10 pb-4">
            <h2 className="text-xl font-semibold tracking-tight text-[#161412]">
              Client &amp; Administrator Roles
            </h2>
            <button
              type="button"
              onClick={fetchUsers}
              className="text-xs font-medium tracking-wide text-[#A6895B] hover:underline"
            >
              {usersLoading ? "Refreshing..." : "Refresh Users"}
            </button>
          </div>

          {usersNotice && (
            <p className="mt-4 border border-[#A6895B]/30 bg-[#FFFFFF] p-3 text-xs text-[#4A443E]">
              {usersNotice}
            </p>
          )}

          <div className="mt-6 divide-y divide-[#161412]/10">
            {usersList.map((u) => (
              <div
                key={u.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-base font-semibold text-[#161412]">
                    {u.firstName || ""} {u.lastName || ""}{" "}
                    <span className="ml-2 border border-[#161412]/20 px-2 py-0.5 text-xs font-medium tracking-wide text-[#A6895B]">
                      {u.role || "client"}
                    </span>
                  </p>
                  <p className="text-xs text-[#4A443E]">{u.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleRole(u)}
                  disabled={u.id === user.id}
                  className="border border-[#161412]/25 px-4 py-2 text-xs font-medium tracking-wide text-[#161412] hover:border-[#A6895B] disabled:opacity-40"
                >
                  {u.id === user.id
                    ? "Current Admin"
                    : u.role === "admin"
                    ? "Demote to Client"
                    : "Promote to Admin"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: INQUIRIES & APPOINTMENTS INBOX */}
      {activeTab === "inquiries" && (
        <div className="mt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#161412]/10 pb-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#7D633A]">
                Client Correspondence · Cloudflare D1
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#161412]">
                Atelier Inquiries &amp; Appointments ({inquiriesList.length})
              </h2>
            </div>

            <div className="-mx-4 flex w-[calc(100%+2rem)] items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:w-auto sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {(["all", "new", "contacted", "scheduled", "archived"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setInquiryFilter(st)}
                    className={`shrink-0 whitespace-nowrap border px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                      inquiryFilter === st
                        ? "border-[#161412] bg-[#161412] text-[#FFFFFF]"
                        : "border-[#161412]/20 text-[#4A443E] hover:border-[#161412]"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
              <button
                type="button"
                onClick={fetchInquiries}
                disabled={inquiriesLoading}
                className="shrink-0 whitespace-nowrap border border-[#161412]/25 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#161412] hover:border-[#7D633A] disabled:opacity-50"
              >
                {inquiriesLoading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>

          {inquiriesNotice && (
            <p className="border border-[#7D633A]/30 bg-[#FFFFFF] px-4 py-3 text-xs text-[#4A443E]">
              {inquiriesNotice}
            </p>
          )}

          {inquiriesList.filter(
            (inq) => inquiryFilter === "all" || inq.status === inquiryFilter
          ).length === 0 ? (
            <div className="border border-[#161412]/10 bg-[#FFFFFF] px-6 py-14 text-center">
              <p className="text-lg font-semibold tracking-tight italic text-[#161412]">
                No client inquiries in this view.
              </p>
              <p className="mt-2 text-xs text-[#4A443E]">
                Private Atelier consultation requests and Ready-to-Wear acquisition inquiries will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {inquiriesList
                .filter(
                  (inq) => inquiryFilter === "all" || inq.status === inquiryFilter
                )
                .map((inq) => (
                  <div
                    key={inq.id}
                    className="-mx-4 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-5 sm:mx-0 sm:border sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#161412]/10 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="border border-[#7D633A]/40 bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-medium tracking-wide text-[#7D633A]">
                            {inq.kind === "acquisition"
                              ? "Acquisition Inquiry"
                              : "Atelier Appointment"}
                          </span>
                          <span className="text-xs font-medium tracking-wide text-[#4A443E]">
                            {new Date(inq.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#161412]">
                          {inq.clientName}
                        </h3>
                        <p className="text-xs text-[#4A443E]">
                          <a
                            href={`mailto:${inq.clientEmail}`}
                            className="underline underline-offset-4 hover:text-[#7D633A]"
                          >
                            {inq.clientEmail}
                          </a>
                          {inq.clientPhone ? ` · ${inq.clientPhone}` : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <select
                          aria-label="Inquiry status"
                          value={inq.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as AdminInquiry["status"];
                            try {
                              const token = await getToken();
                              const res = await fetch("/api/admin/inquiries", {
                                method: "PATCH",
                                headers: {
                                  "Content-Type": "application/json",
                                  Authorization: `Bearer ${token}`,
                                },
                                body: JSON.stringify({
                                  id: inq.id,
                                  status: nextStatus,
                                }),
                              });
                              if (res.ok) {
                                setInquiriesList((prev) =>
                                  prev.map((row) =>
                                    row.id === inq.id
                                      ? { ...row, status: nextStatus }
                                      : row
                                  )
                                );
                              }
                            } catch {
                              // ignore
                            }
                          }}
                          className="border border-[#161412]/25 bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium tracking-wide text-[#161412] outline-none"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="scheduled">Scheduled</option>
                          <option value="archived">Archived</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDialog({
                              eyebrow: "Delete Inquiry",
                              title: `Remove inquiry from "${inq.clientName}"?`,
                              message:
                                "This permanently deletes this inquiry record from Cloudflare D1.",
                              confirmLabel: "Delete Inquiry",
                              destructive: true,
                              onConfirm: async () => {
                                try {
                                  const token = await getToken();
                                  const res = await fetch(
                                    `/api/admin/inquiries?id=${encodeURIComponent(inq.id)}`,
                                    {
                                      method: "DELETE",
                                      headers: { Authorization: `Bearer ${token}` },
                                    }
                                  );
                                  if (res.ok) {
                                    setInquiriesList((prev) =>
                                      prev.filter((row) => row.id !== inq.id)
                                    );
                                  }
                                } catch {
                                  // ignore
                                }
                                setConfirmDialog(null);
                              },
                            });
                          }}
                          className="border border-[#161412]/20 px-3 py-1.5 text-xs font-medium tracking-wide text-[#4A443E] hover:border-red-700 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 text-xs text-[#4A443E] sm:grid-cols-3">
                      {inq.salon && (
                        <div>
                          <span className="block text-xs font-medium tracking-wide text-[#4A443E]">
                            Preferred Atelier
                          </span>
                          <span className="mt-1 block text-[#161412]">
                            {{
                              makati: "Makati Atelier",
                              pangasinan: "Alcala Atelier",
                              alcala: "Alcala Atelier",
                              virtual: "Virtual Consultation",
                            }[inq.salon.toLowerCase()] || inq.salon}
                          </span>
                        </div>
                      )}
                      {inq.inquiryType && (
                        <div>
                          <span className="block text-xs font-medium tracking-wide text-[#4A443E]">
                            Consultation Focus
                          </span>
                          <span className="mt-1 block text-[#161412]">
                            {inq.inquiryType}
                          </span>
                        </div>
                      )}
                      {(inq.preferredDate || inq.preferredTime) && (
                        <div>
                          <span className="block text-xs font-medium tracking-wide text-[#4A443E]">
                            Preferred Schedule
                          </span>
                          <span className="mt-1 block text-[#161412]">
                            {[inq.preferredDate, inq.preferredTime]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </div>
                      )}
                    </div>

                    {inq.items && inq.items.length > 0 && (
                      <div className="mt-4 border-t border-[#161412]/10 pt-3">
                        <p className="text-xs font-medium tracking-wide text-[#4A443E]">
                          Selected Silhouettes / Pieces
                        </p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {inq.items.map((item, idx) => (
                            <li
                              key={`${item.id}-${idx}`}
                              className="border border-[#161412]/15 bg-[#FFFFFF] px-3 py-1 text-[11px] text-[#161412]"
                            >
                              {item.title}
                              {item.size ? ` · Size ${item.size}` : ""}
                              {item.quantity && item.quantity > 1
                                ? ` × ${item.quantity}`
                                : ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {inq.notes && (
                      <p className="mt-4 border-t border-[#161412]/10 pt-3 text-xs italic leading-relaxed text-[#4A443E]">
                        &ldquo;{inq.notes}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: INNER CIRCLE NEWSLETTER */}
      {activeTab === "newsletter" && (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <form
            onSubmit={handleSendNewsletter}
            className="-mx-4 space-y-5 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-8 lg:col-span-7"
          >
            <h2 className="text-xl font-semibold tracking-tight text-[#161412]">
              Compose Inner Circle Dispatch
            </h2>
            <div>
              <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                Email Subject
              </label>
              <input
                type="text"
                required
                value={nlSubject}
                onChange={(e) => setNlSubject(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                Editorial Headline
              </label>
              <input
                type="text"
                required
                value={nlHeadline}
                onChange={(e) => setNlHeadline(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] px-3 py-2 text-sm text-[#161412] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium tracking-wide text-[#4A443E]">
                Message Body
              </label>
              <textarea
                rows={5}
                required
                value={nlBody}
                onChange={(e) => setNlBody(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#161412]/20 bg-[#FAFAFA] p-3 text-sm text-[#161412] leading-relaxed outline-none"
              />
            </div>

            {nlNotice && <p className="text-xs text-[#A6895B]">{nlNotice}</p>}

            <button
              type="submit"
              disabled={nlSending}
              className="bg-[#161412] px-8 py-4 text-xs font-medium tracking-wide text-[#FFFFFF] hover:bg-[#A6895B] disabled:opacity-50"
            >
              {nlSending
                ? "Dispatching..."
                : `Send to ${subscribers.length} Subscriber(s)`}
            </button>
          </form>

          <div className="-mx-4 border-y border-[#161412]/12 bg-[#FFFFFF] px-4 py-6 sm:mx-0 sm:border sm:p-8 lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#A6895B]">
              Audience
            </p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#161412]">
              Inner Circle Subscribers ({subscribers.length})
            </h3>
            <ul className="mt-6 divide-y divide-[#161412]/10 text-xs text-[#4A443E]">
              {subscribers.map((email) => (
                <li key={email} className="py-2.5 text-[#161412]">
                  {email}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Atelier Confirmation Modal */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161412]/55 p-4 backdrop-blur-xs"
          onClick={() => setConfirmDialog(null)}
        >
          <div
            className="w-full max-w-md border border-[#161412]/20 bg-[#FFFFFF] p-7 shadow-2xl sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-semibold tracking-wide text-[#7D633A]">
              {confirmDialog.eyebrow}
            </p>
            <h3 className="mt-2 text-xl font-semibold tracking-tight font-normal text-[#161412]">
              {confirmDialog.title}
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#4A443E]">
              {confirmDialog.message}
            </p>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="border border-[#161412]/25 px-6 py-3 text-xs font-medium tracking-wide text-[#161412] transition-colors hover:border-[#161412]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className={`px-6 py-3 text-xs font-medium tracking-wide text-[#FFFFFF] transition-colors ${
                  confirmDialog.destructive
                    ? "bg-[#9E3B33] hover:bg-[#7D2B24]"
                    : "bg-[#161412] hover:bg-[#7D633A]"
                }`}
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
      </main>
    </div>
  );
}
