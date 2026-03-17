import { useEffect, useState } from "react";

/* ✅ Define the correct event type */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallButton() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent); // ✅ cast properly
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const installApp = async () => {
    if (!prompt) return;

    await prompt.prompt(); // ✅ now TS understands this

    const choice = await prompt.userChoice;

    if (choice.outcome === "accepted") {
      console.log("User installed the app");
    } else {
      console.log("User dismissed install");
    }
  };

  if (!prompt) return null;

  return (
    <button onClick={installApp}>
      Install Judges App
    </button>
  );
}
