import { useEffect, useRef } from "react";

export default function GoogleSignInButton({ onAuthSuccess, btnText = "continue_with" }) {
  const buttonRef = useRef(null);

  useEffect(() => {
    const handleCredentialResponse = async (response) => {
      try {
        const res = await fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential: response.credential }),
        });
        const data = await res.json();
        if (data.success) {
          onAuthSuccess(data.user);
        } else {
          alert("Authentication failed: " + data.message);
        }
      } catch (err) {
        console.error("Google Auth Error:", err);
      }
    };

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (window.google && clientId) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
      });

      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "pill",
        text: btnText,
        width: 280,
      });
    }
  }, [onAuthSuccess, btnText]);

  return (
    <div className="flex flex-col items-center gap-2 my-2">
      <div ref={buttonRef} />
      {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
        <p className="text-[10px] text-amber-400">
          Set VITE_GOOGLE_CLIENT_ID in .env to enable Google OAuth.
        </p>
      )}
    </div>
  );
}
