import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAtelier } from "@/context/AtelierContext";

export default function Footer() {
  const { addSubscriber } = useAtelier();
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      addSubscriber(email);
      setJoined(true);
      setEmail("");
    }
  };

  return (
    <footer className="border-t border-[#161412]/10 bg-[#FFFFFF] py-16">
      <div className="mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:gap-10">
          {/* Column 1: The House (left-positioned on mobile with centered text) */}
          <div className="w-fit text-center lg:w-auto lg:text-left">
            <h4 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#161412]">
              The House
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#4A443E]">
              <li>
                <Link to="/atelier" className="hover:text-[#161412]">
                  The Atelier &amp; Heritage
                </Link>
              </li>
              <li>
                <Link to="/crowned-couture" className="hover:text-[#161412]">
                  Crowned Couture
                </Link>
              </li>
              <li>
                <Link to="/films" className="hover:text-[#161412]">
                  Atelier Films
                </Link>
              </li>
              <li className="hidden lg:block">
                <Link
                  to="/book-an-appointment"
                  className="hover:text-[#161412]"
                >
                  Request an Appointment
                </Link>
              </li>
              <li>
                <Link to="/policies" className="hover:text-[#161412]">
                  Client Care &amp; Policies
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Collections (right-positioned on mobile with centered text) */}
          <div className="ml-auto w-fit text-center lg:ml-0 lg:w-auto lg:text-left">
            <h4 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#161412]">
              Collections
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#4A443E]">
              <li>
                <Link to="/haute-couture" className="hover:text-[#161412]">
                  Haute Couture
                </Link>
              </li>
              <li>
                <Link to="/bridal" className="hover:text-[#161412]">
                  Bridal Couture
                </Link>
              </li>
              <li>
                <Link to="/ready-to-wear" className="hover:text-[#161412]">
                  Ready-to-Wear
                </Link>
              </li>
              <li>
                <Link to="/atelier-archive" className="hover:text-[#161412]">
                  Atelier Archive
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Salons (centered on mobile) */}
          <div className="col-span-2 text-center lg:col-span-1 lg:text-left">
            <h4 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#161412]">
              Client Care &amp; Ateliers
            </h4>
            <p className="mx-auto mt-4 max-w-xs text-xs leading-relaxed text-[#4A443E] lg:mx-0">
              20 Namtan Bldg., National Road, Alcala, 2425 Pangasinan, Philippines
            </p>
            <div className="mt-3 space-y-1.5 text-xs">
              <a
                href="mailto:rianfernandez888@gmail.com"
                className="block text-[#161412] underline decoration-[#161412]/40 underline-offset-4 hover:text-[#7D633A]"
              >
                rianfernandez888@gmail.com
              </a>
              <a
                href="https://wa.me/639275642888"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#161412] underline decoration-[#161412]/40 underline-offset-4 hover:text-[#7D633A]"
              >
                WhatsApp: +63 927 564 2888
              </a>
            </div>
          </div>

          {/* Column 4: The Inner Circle (centered on mobile) */}
          <div className="col-span-2 text-center lg:col-span-1 lg:text-left">
            <h4 className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#161412]">
              The Inner Circle
            </h4>
            <p className="mx-auto mt-4 max-w-xs text-xs leading-relaxed text-[#4A443E] lg:mx-0">
              Receive private dispatches on seasonal couture presentations and
              trunk shows.
            </p>
            {joined ? (
              <p className="mt-4 text-xs uppercase tracking-[0.18em] text-[#7D633A]">
                Welcome to the Inner Circle ✓
              </p>
            ) : (
              <form
                onSubmit={handleJoin}
                className="mx-auto mt-4 flex max-w-xs items-center gap-2 border-b border-[#161412]/40 pb-1.5 lg:mx-0"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-transparent text-xs text-[#161412] outline-none placeholder:text-[#4A443E]/80"
                />
                <button
                  type="submit"
                  className="shrink-0 bg-[#161412] px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#7D633A]"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="w-full px-6 sm:px-10 lg:px-14">
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#161412]/12 pt-8 text-center text-[11px] uppercase tracking-[0.2em] text-[#4A443E] sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <img
              src="/images/rf-logo.png"
              alt="Rian Fernandez Atelier"
              className="h-5 w-auto object-contain"
            />
            <p>© {new Date().getFullYear()} Rian Fernandez Atelier</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <span className="hidden md:inline">Alcala · Makati · New York · Dubai</span>
            <a
              href="https://www.instagram.com/rianfernandez888"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
            >
              Instagram
            </a>
            <a
              href="https://www.tiktok.com/@rianfernandez888"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
            >
              TikTok
            </a>
            <a
              href="https://web.facebook.com/rian.fernandez"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
            >
              Facebook
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
