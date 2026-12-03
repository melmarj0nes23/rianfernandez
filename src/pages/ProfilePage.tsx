import React, { useState, useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { useUser, useClerk } from "@clerk/react";
import { useAtelier } from "@/context/AtelierContext";
import { formatPrice } from "@/data/collections";

export default function ProfilePage() {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const {
    fittingItems,
    removeFitting,
    bagItems,
    currency,
    openDrawer,
    setActiveCreation,
  } = useAtelier();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [preferredSalon, setPreferredSalon] = useState("Makati Private Atelier");
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hips, setHips] = useState("");
  const [hollowToHem, setHollowToHem] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      const meta = (user.unsafeMetadata || {}) as Record<string, string>;
      setPreferredSalon(meta.preferredSalon || "Makati Private Atelier");
      setBust(meta.bust || "");
      setWaist(meta.waist || "");
      setHips(meta.hips || "");
      setHollowToHem(meta.hollowToHem || "");
    }
  }, [user]);

  if (!isLoaded) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-[#A6895B]">
          Loading Private Dossier...
        </p>
      </main>
    );
  }

  if (!isSignedIn || !user) {
    return <Navigate to="/sign-in" replace />;
  }

  const primaryEmail = user.primaryEmailAddress?.emailAddress || "";
  const isAdmin =
    (user.publicMetadata as { role?: string } | undefined)?.role === "admin";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice("");
    try {
      await user.update({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        unsafeMetadata: {
          ...user.unsafeMetadata,
          preferredSalon,
          bust,
          waist,
          hips,
          hollowToHem,
        },
      });
      setSavedNotice("Client dossier and measurement profile updated.");
    } catch {
      setSavedNotice("Unable to save changes right now. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1480px] px-6 pt-8 pb-16 lg:px-12 lg:pt-12 lg:pb-20">
      {/* Editorial Header Band */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#161412]/10 pb-10 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/images/rf-logo.png"
              alt="Rian Fernandez Monogram"
              className="h-7 w-auto object-contain"
            />
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#A6895B]">
              The Inner Circle · Private Client Dossier
            </p>
          </div>
          <h1 className="mt-3 font-editorial text-4xl font-normal text-[#161412] sm:text-5xl">
            Welcome,{" "}
            <span className="italic">
              {user.firstName || primaryEmail.split("@")[0]}
            </span>
          </h1>
          <p className="mt-2 text-xs text-[#6E675F]">{primaryEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin ? (
            <Link
              to="/admin/catalog"
              className="border border-[#7D633A] bg-[#FFFFFF] px-6 py-3 text-[11px] uppercase tracking-[0.22em] text-[#161412] transition-colors hover:bg-[#7D633A] hover:text-[#FFFFFF]"
            >
              Admin Atelier →
            </Link>
          ) : (
            <Link
              to="/book-an-appointment"
              className="bg-[#161412] px-6 py-3 text-[10px] uppercase tracking-[0.24em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B]"
            >
              Book Private Atelier
            </Link>
          )}
          <button
            type="button"
            onClick={() => signOut({ redirectUrl: "/" })}
            className="border border-[#161412]/25 px-6 py-3 text-[10px] uppercase tracking-[0.24em] text-[#161412] transition-colors hover:border-[#161412]"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Grid: Left = Client Details & Measurements, Right = Fitting Selection & Atelier Bag */}
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Client Details & Bespoke Measurements */}
        <section className="border border-[#161412]/12 bg-[#FFFFFF] p-5 sm:p-10 lg:col-span-6">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#A6895B]">
            Client Profile
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-normal text-[#161412]">
            Identity &amp; Bespoke Measurements
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#6E675F]">
            Maintain your personal details and atelier measurements for seamless
            Bridal, Couture, and Made-to-Measure consultations.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-8 space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-2 w-full border-b border-[#161412]/25 bg-transparent py-2 text-sm text-[#161412] outline-none focus:border-[#A6895B]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-2 w-full border-b border-[#161412]/25 bg-transparent py-2 text-sm text-[#161412] outline-none focus:border-[#A6895B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                Preferred Atelier
              </label>
              <select
                value={preferredSalon}
                onChange={(e) => setPreferredSalon(e.target.value)}
                className="mt-2 w-full border-b border-[#161412]/25 bg-transparent py-2 text-sm text-[#161412] outline-none focus:border-[#A6895B]"
              >
                <option value="Makati Private Atelier">Makati Private Atelier</option>
                <option value="Alcala, Pangasinan Flagship Atelier">
                  Alcala, Pangasinan Flagship Atelier
                </option>
                <option value="International Virtual Consultation">
                  International Virtual Consultation
                </option>
              </select>
            </div>

            <div className="border-t border-[#161412]/10 pt-6">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#6E675F]">
                Atelier Measurement Record (Inches / cm)
              </p>
              <div className="mt-4 grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                    Bust
                  </label>
                  <input
                    type="text"
                    value={bust}
                    onChange={(e) => setBust(e.target.value)}
                    placeholder='e.g. 34"'
                    className="mt-1.5 w-full border-b border-[#161412]/20 bg-transparent py-2 text-xs text-[#161412] outline-none focus:border-[#A6895B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                    Waist
                  </label>
                  <input
                    type="text"
                    value={waist}
                    onChange={(e) => setWaist(e.target.value)}
                    placeholder='e.g. 26"'
                    className="mt-1.5 w-full border-b border-[#161412]/20 bg-transparent py-2 text-xs text-[#161412] outline-none focus:border-[#A6895B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                    Hips
                  </label>
                  <input
                    type="text"
                    value={hips}
                    onChange={(e) => setHips(e.target.value)}
                    placeholder='e.g. 36"'
                    className="mt-1.5 w-full border-b border-[#161412]/20 bg-transparent py-2 text-xs text-[#161412] outline-none focus:border-[#A6895B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#6E675F]">
                    Hollow to Hem
                  </label>
                  <input
                    type="text"
                    value={hollowToHem}
                    onChange={(e) => setHollowToHem(e.target.value)}
                    placeholder='e.g. 58"'
                    className="mt-1.5 w-full border-b border-[#161412]/20 bg-transparent py-2 text-xs text-[#161412] outline-none focus:border-[#A6895B]"
                  />
                </div>
              </div>
            </div>

            {savedNotice && (
              <p className="text-xs text-[#A6895B]">{savedNotice}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-[#161412] py-4 text-[11px] uppercase tracking-[0.24em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B] disabled:opacity-50"
            >
              {saving ? "Saving Dossier..." : "Save Client Dossier"}
            </button>
          </form>
        </section>

        {/* Right Column: Fitting Selection & Atelier Bag */}
        <div className="flex flex-col gap-10 lg:col-span-6">
          {/* Fitting Selection */}
          <section className="flex flex-1 flex-col border border-[#161412]/12 bg-[#FFFFFF] p-7 sm:p-9">
            <div className="flex items-baseline justify-between border-b border-[#161412]/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#A6895B]">
                  Couture &amp; Bridal
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-[#161412]">
                  Fitting Selection ({fittingItems.length})
                </h2>
              </div>
              <Link
                to="/bridal"
                className="text-[10px] uppercase tracking-[0.2em] text-[#6E675F] underline underline-offset-4 hover:text-[#161412]"
              >
                Explore Bridal
              </Link>
            </div>

            {fittingItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <p className="font-editorial text-xl italic text-[#6E675F]">
                  No silhouettes curated yet.
                </p>
                <Link
                  to="/haute-couture"
                  className="mt-4 inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.24em] text-[#161412] hover:text-[#A6895B]"
                >
                  Discover Haute Couture
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {fittingItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 border-b border-[#161412]/8 pb-4"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      onClick={() => setActiveCreation(item)}
                      className="h-20 w-16 cursor-pointer object-cover bg-[#FFFFFF]"
                    />
                    <div className="flex-1">
                      <p className="text-[9px] uppercase tracking-[0.22em] text-[#A6895B]">
                        {item.seasonYear}
                      </p>
                      <h3 className="font-editorial text-lg text-[#161412]">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-[#6E675F]">
                        {item.atelierHours}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFitting(item.id)}
                      className="text-[10px] uppercase tracking-[0.18em] text-[#6E675F] hover:text-[#161412]"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Atelier Bag Summary */}
          <section className="flex flex-1 flex-col border border-[#161412]/12 bg-[#FFFFFF] p-7 sm:p-9">
            <div className="flex items-baseline justify-between border-b border-[#161412]/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#A6895B]">
                  Ready-to-Wear
                </p>
                <h2 className="mt-1 font-editorial text-2xl text-[#161412]">
                  Atelier Bag ({bagItems.reduce((a, b) => a + b.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openDrawer("bag")}
                className="text-[10px] uppercase tracking-[0.2em] text-[#6E675F] underline underline-offset-4 hover:text-[#161412]"
              >
                Open Bag
              </button>
            </div>

            {bagItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                <p className="font-editorial text-xl italic text-[#6E675F]">
                  Your Atelier Bag is empty.
                </p>
                <Link
                  to="/ready-to-wear"
                  className="mt-4 inline-block border-b border-[#161412] pb-1 text-[10px] uppercase tracking-[0.24em] text-[#161412] hover:text-[#A6895B]"
                >
                  Explore Ready-to-Wear
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {bagItems.map((item) => (
                  <div
                    key={`${item.creation.id}-${item.size}`}
                    className="flex items-center justify-between border-b border-[#161412]/8 pb-3 text-xs"
                  >
                    <div>
                      <p className="font-editorial text-lg text-[#161412]">
                        {item.creation.title}
                      </p>
                      <p className="text-[11px] text-[#6E675F]">
                        Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-[#161412]">
                      {item.creation.priceUSD
                        ? formatPrice(
                            item.creation.priceUSD * item.quantity,
                            currency
                          )
                        : "Upon Request"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
