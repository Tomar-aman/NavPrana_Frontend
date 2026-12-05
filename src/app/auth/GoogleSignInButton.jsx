"use client";

import { useEffect, useRef, useCallback } from "react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { googleLogin } from "@/redux/features/authSlice";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

const GoogleSignInButton = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const tokenClientRef = useRef(null);

  const handleGoogleSuccess = useCallback(
    async (tokenResponse) => {
      try {
        await dispatch(googleLogin(tokenResponse.access_token)).unwrap();
        toast.success("Login successful");
        router.push("/");
      } catch (err) {
        toast.error(err || "Google login failed");
      }
    },
    [dispatch, router],
  );

  useEffect(() => {
    const existingScript = document.getElementById("google-gsi-script");

    const initializeGoogle = () => {
      if (!window.google?.accounts?.oauth2) return;

      tokenClientRef.current =
        window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: "email profile",
          callback: handleGoogleSuccess,
        });
    };

    if (existingScript) {
      initializeGoogle();
    } else {
      const script = document.createElement("script");
      script.id = "google-gsi-script";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.head.appendChild(script);
    }
  }, [handleGoogleSuccess]);

  const handleClick = () => {
    if (tokenClientRef.current) {
      tokenClientRef.current.requestAccessToken();
    }
  };

  return (
    <div className="w-full">
      {/* Divider */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#b8913a]/40" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7a55]">or continue with</span>
        <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#b8913a]/40" />
      </div>

      {/* Google button */}
      <button
        type="button"
        onClick={handleClick}
        className="w-full min-h-12 flex items-center justify-center gap-3 py-3 px-5
          rounded-full border border-[#b8913a]/35 bg-[#fffdf8] text-[#1b261b]
          shadow-[0_12px_26px_-20px_rgba(60,45,20,0.55)]
          hover:border-[#b8913a]/70 hover:bg-white transition-all text-[0.74rem] font-semibold uppercase tracking-[0.18em] cursor-pointer"
      >
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        Google
      </button>
    </div>
  );
};

export default GoogleSignInButton;
