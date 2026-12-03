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
    <footer className="border-t border-[#161412]/10 bg-[#FAF8F5] py-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: The House */}
          <div>
            <h4 className="text-[10px] uppercase tracking-[0.26em] text-[#161412]">
              The House
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#6E675F]">
              <li>
                <Link to="/atelier" className="hover:text-[#161412]">
                  The Atelier &amp; Heritage
                </Link>
              </li>
              <li>
                <Link to="/couture-archive" className="hover:text-[#161412]">
                  The Crown Archive
                </Link>
              </li>
              <li>
                <Link to="/films" className="hover:text-[#161412]">
                  Atelier Films
                </Link>
              </li>
              <li>
                <Link
                  to="/book-an-appointment"
                  className="hover:text-[#161412]"
                >
                  Request an Appointment
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Collections */}
          <div>
            <h4 className="text-[10px] uppercase tracking-[0.26em] text-[#161412]">
              Collections
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-[#6E675F]">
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
            </ul>
          </div>

          {/* Column 3: Salons */}
          <div>
            <div className="flex items-center gap-2.5">
              <img
                src="/images/rf-logo.png"
                alt="Rian Fernandez Atelier"
                className="h-5 w-auto object-contain"
              />
              <h4 className="text-[10px] uppercase tracking-[0.26em] text-[#161412]">
                Client Care &amp; Salons
              </h4>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#6E675F]">
              20 Namtan Bldg., National Road, Alcala, 2425 Pangasinan, Philippines
            </p>
            <div className="mt-3 space-y-1 text-xs">
              <a
                href="mailto:rianfernandez888@gmail.com"
                className="block text-[#161412] underline decoration-[#161412]/30 underline-offset-4 hover:text-[#A6895B]"
              >
                rianfernandez888@gmail.com
              </a>
              <a
                href="https://wa.me/639275642888"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#161412] underline decoration-[#161412]/30 underline-offset-4 hover:text-[#A6895B]"
              >
                WhatsApp: +63 927 564 2888
              </a>
            </div>
          </div>

          {/* Column 4: The Inner Circle */}
          <div>
            <h4 className="text-[10px] uppercase tracking-[0.26em] text-[#161412]">
              The Inner Circle
            </h4>
            <p className="mt-4 text-xs leading-relaxed text-[#6E675F]">
              Receive private dispatches on seasonal couture presentations and
              trunk shows.
            </p>
            {joined ? (
              <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-[#A6895B]">
                Welcome to the Inner Circle ✓
              </p>
            ) : (
              <form
                onSubmit={handleJoin}
                className="mt-4 flex border-b border-[#161412]/30 pb-1.5"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-transparent text-xs outline-none placeholder:text-[#6E675F]/70"
                />
                <button
                  type="submit"
                  className="pl-3 text-[10px] uppercase tracking-[0.24em] text-[#161412] hover:text-[#A6895B]"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#161412]/10 pt-8 text-[10px] uppercase tracking-[0.22em] text-[#6E675F] sm:flex-row">
          <p>© {new Date().getFullYear()} Rian Fernandez Atelier</p>
          <p>Alcala · Makati · New York · Dubai · @rianfernandez888</p>
        </div>
      </div>
    </footer>
  );
}
