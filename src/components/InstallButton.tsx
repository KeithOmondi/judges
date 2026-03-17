import { useEffect, useState } from "react";

/* ✅ Define the correct event type */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallButton() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  // Detect iOS for manual instruction
  useEffect(() => {
    const ua = window.navigator.userAgent;
    const isApple = /iPhone|iPad|iPod/i.test(ua);
    // Also check if it's already in standalone mode (installed)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches 
                         || (window.navigator as any).standalone;
    
    setIsIOS(isApple);
    if (isStandalone) setInstalled(true);
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);

    const installedHandler = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("appinstalled", installedHandler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);

  const installApp = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
  };

  if (installed) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[200]">
      {prompt ? (
        <button
          onClick={installApp}
          className="bg-[#355E3B] text-white px-6 py-3 rounded-full shadow-2xl 
                     border-2 border-[#C5A059]/30 font-bold flex items-center gap-2
                     hover:bg-[#2a4a2e] transition-all active:scale-95 animate-bounce"
        >
          <span className="text-lg">📥</span> Install ORHC Portal
        </button>
      ) : isIOS ? (
        <div className="bg-white/90 backdrop-blur-md border border-[#355E3B]/20 
                        text-[#355E3B] px-5 py-3 rounded-2xl shadow-xl text-sm font-bold
                        flex flex-col items-center gap-1 animate-in fade-in slide-in-from-bottom-4">
          <p>To Install on iOS:</p>
          <p className="text-[10px] text-slate-500 font-medium">
            Tap <span className="text-blue-500">Share</span> then <span className="font-bold">"Add to Home Screen"</span>
          </p>
        </div>
      ) : null}
    </div>
  );
}