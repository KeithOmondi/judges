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
    setIsIOS(/iPhone|iPad|iPod/i.test(ua));
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);

    const installedHandler = () => setInstalled(true);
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
      console.log("User installed the app");
      setInstalled(true);
    } else {
      console.log("User dismissed install");
    }
  };

  if (installed) return null; // Hide after install

  return (
    <div>
      {prompt ? (
        <button
          onClick={installApp}
          className="bg-[#0f172a] text-white px-4 py-2 rounded shadow-lg 
                     animate-bounce-in animate-pulse hover:animate-none transition-all"
        >
          Install Judges App
        </button>
      ) : isIOS ? (
        <div className="bg-[#0f172a] text-white px-4 py-2 rounded shadow-lg text-xs text-center 
                        animate-bounce-in animate-pulse hover:animate-none transition-all">
          Tap Share → Add to Home Screen
        </div>
      ) : (
        <button
          disabled
          className="bg-gray-400 text-white px-4 py-2 rounded shadow-lg cursor-not-allowed
                     animate-bounce-in transition-all"
        >
          Install Unavailable
        </button>
      )}
    </div>
  );
}
