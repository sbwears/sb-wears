import { useEffect, useRef, useState } from "react";
import axios from "axios";

const SCRIPT_URL = "https://accounts.google.com/gsi/client";
const MAX_BUTTON_WIDTH = 400; // Google's limit

let scriptPromise;
const loadGoogleScript = () => {
  scriptPromise ||= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => {
      scriptPromise = undefined; // allow another try next time
      script.remove();
      reject(new Error("Could not load Google login"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
};

// Google's own "Continue with Google" button. Shows nothing until the server
// has a GOOGLE_CLIENT_ID. Calls onCredential with the token Google returns.
// While `disabled` the button is faded and pressing it calls onDisabledClick.
export default function GoogleLoginButton({ onCredential, disabled = false, onDisabledClick }) {
  const containerRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    onCredentialRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    let cancelled = false;

    const showButton = async () => {
      try {
        const { data } = await axios.get("/api/users/auth/google");
        if (cancelled) return;
        if (!data.clientId) {
          setStatus("disabled");
          return;
        }

        await loadGoogleScript();
        if (cancelled || !containerRef.current) return;

        const { id: google } = window.google.accounts;
        google.initialize({
          client_id: data.clientId,
          callback: ({ credential }) => onCredentialRef.current(credential),
        });
        google.renderButton(containerRef.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          width: Math.min(containerRef.current.offsetWidth, MAX_BUTTON_WIDTH),
        });
        setStatus("ready");
      } catch (error) {
        console.error("Google login unavailable:", error);
        if (!cancelled) setStatus("error");
      }
    };

    showButton();
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === "disabled") return null;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6 text-sm text-gray-500">
        <span className="flex-1 border-t border-gray-300" />
        or
        <span className="flex-1 border-t border-gray-300" />
      </div>
      <p className="mb-3 text-sm text-center text-gray-600">
        New here? Create your account with Google
      </p>
      <div className="relative">
        {/* Google draws the button in its own frame, so it cannot be disabled
            directly: `inert` blocks the keyboard and the cover catches taps. */}
        <div
          ref={containerRef}
          inert={disabled ? "" : undefined}
          className={`flex justify-center min-h-[44px] ${disabled ? "opacity-50" : ""}`}
        />
        {disabled && (
          <div
            className="absolute inset-0 cursor-not-allowed"
            onClick={onDisabledClick}
          />
        )}
      </div>
      {status === "error" && (
        <p className="text-sm text-center text-red-600" role="alert">
          Google login is unavailable right now. Please try again later.
        </p>
      )}
    </div>
  );
}
