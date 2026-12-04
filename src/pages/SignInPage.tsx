import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSignIn } from "@clerk/react/legacy";
import { useAtelier } from "@/context/AtelierContext";

export default function SignInPage() {
  const { isLoaded, signIn, setActive } = useSignIn();
  const { landingConfig } = useAtelier();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingCode, setPendingCode] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!isLoaded) {
      setError(
        "Authentication service is still initializing. Please wait a moment and refresh."
      );
      return;
    }
    setError("");
    try {
      await signIn.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "/sso-callback",
        redirectUrlComplete: "/",
      });
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "errors" in err
          ? (err as { errors?: { message?: string }[] }).errors?.[0]?.message
          : undefined;
      setError(msg || "Unable to connect with Google right now.");
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;
    setError("");
    setLoading(true);

    try {
      const result = await signIn.create({
        identifier: email,
        ...(password ? { password } : {}),
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        navigate("/");
      } else if (result.status === "needs_first_factor") {
        const emailFactor = result.supportedFirstFactors?.find(
          (f) => f.strategy === "email_code"
        );
        if (emailFactor && "emailAddressId" in emailFactor) {
          await signIn.prepareFirstFactor({
            strategy: "email_code",
            emailAddressId: emailFactor.emailAddressId,
          });
          setPendingCode(true);
        } else {
          setError("Please enter your password to continue.");
        }
      } else {
        setError("Additional verification required. Please check your email.");
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "errors" in err
          ? (err as { errors?: { message?: string }[] }).errors?.[0]?.message
          : undefined;
      setError(msg || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;
    setError("");
    setLoading(true);
    try {
      const result = await signIn.attemptFirstFactor({
        strategy: "email_code",
        code,
      });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        navigate("/");
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "errors" in err
          ? (err as { errors?: { message?: string }[] }).errors?.[0]?.message
          : undefined;
      setError(msg || "Invalid verification code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-8 lg:px-12 lg:py-12">
      <div className="grid grid-cols-1 items-stretch border border-[#161412]/12 bg-[#FFFFFF] lg:grid-cols-12">
        {/* Left Editorial Image */}
        <div className="relative hidden overflow-hidden bg-[#F6F5F3] lg:col-span-5 lg:block">
          <img
            src={landingConfig.heroImage || "/images/og-cover.jpg"}
            alt="Rian Fernandez Atelier Private Client"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161412]/90 via-[#161412]/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-9 text-[#FFFFFF]">
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#EDE6DC]">
              The Inner Circle
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-normal leading-tight">
              Your Private Atelier Dossier
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#FFFFFF]">
              Access your saved Bridal and Couture fitting selections, private
              atelier appointments, and Ready-to-Wear acquisitions.
            </p>
          </div>
        </div>

        {/* Right Bespoke Editorial Sign-In Form */}
        <div className="flex flex-col justify-center bg-[#FFFFFF] px-5 py-10 sm:px-14 lg:col-span-7 lg:py-12">
          <div className="mx-auto w-full max-w-md">
            <div className="flex flex-col items-center text-center">
              <img
                src="/images/rf-logo.png"
                alt="Rian Fernandez Monogram"
                className="h-9 w-auto object-contain"
              />
              <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#7D633A]">
                Client Atelier Access
              </p>
              <h1 className="mt-2 font-editorial text-4xl font-normal text-[#161412]">
                {pendingCode ? "Verify Your Email" : "Welcome Back"}
              </h1>
              <p className="mt-2 text-xs text-[#4A443E]">
                {pendingCode
                  ? `Enter the verification code sent to ${email}.`
                  : "Sign in to your Rian Fernandez Atelier account."}
              </p>
            </div>

            {error && (
              <div className="mt-6 border border-[#9E3B33]/30 bg-[#9E3B33]/5 px-4 py-3 text-xs text-[#9E3B33]">
                {error}
              </div>
            )}

            {!pendingCode ? (
              <div className="mt-8 space-y-6">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="flex w-full items-center justify-center gap-3 border border-[#161412]/25 bg-transparent py-3.5 text-[11px] uppercase tracking-[0.22em] text-[#161412] transition-colors hover:border-[#A6895B] hover:bg-[#F6F5F3]"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <div className="flex items-center gap-4">
                  <span className="h-[1px] flex-1 bg-[#161412]/12" />
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#6E675F]">
                    Or
                  </span>
                  <span className="h-[1px] flex-1 bg-[#161412]/12" />
                </div>

                <form onSubmit={handleEmailSignIn} className="space-y-5">
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[#4A443E]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@domain.com"
                      className="mt-2 w-full border-b border-[#161412]/35 bg-transparent py-2.5 text-sm text-[#161412] outline-none transition-colors placeholder:text-[#4A443E]/60 focus:border-[#7D633A]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.2em] text-[#4A443E]">
                      Password{" "}
                      <span className="font-normal text-[#4A443E]/80">
                        (optional if using email code)
                      </span>
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="mt-2 w-full border-b border-[#161412]/35 bg-transparent py-2.5 text-sm text-[#161412] outline-none transition-colors placeholder:text-[#4A443E]/60 focus:border-[#7D633A]"
                    />
                  </div>

                  <div id="clerk-captcha" />

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#161412] py-4 text-[11px] uppercase tracking-[0.26em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B] disabled:opacity-50"
                  >
                    {loading ? "Authenticating..." : "Enter the Atelier"}
                  </button>
                </form>
              </div>
            ) : (
              <form onSubmit={handleVerifyCode} className="mt-8 space-y-6">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#6E675F]">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="mt-2 w-full border-b border-[#161412]/25 bg-transparent py-2.5 text-center text-lg tracking-[0.3em] text-[#161412] outline-none focus:border-[#A6895B]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#161412] py-4 text-[11px] uppercase tracking-[0.26em] text-[#FFFFFF] transition-colors hover:bg-[#A6895B] disabled:opacity-50"
                >
                  {loading ? "Verifying..." : "Confirm & Sign In"}
                </button>
              </form>
            )}

            <p className="mt-8 text-center text-xs text-[#4A443E]">
              New to Rian Fernandez Atelier?{" "}
              <Link
                to="/sign-up"
                className="ml-1 font-medium text-[#161412] underline underline-offset-4 hover:text-[#7D633A]"
              >
                Create Private Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
