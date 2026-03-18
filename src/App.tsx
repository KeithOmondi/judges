import { useEffect, useRef, useState } from "react";
import { BrowserRouter } from "react-router-dom";
import { Provider, useDispatch, useSelector } from "react-redux";
import { Toaster } from "react-hot-toast";
import { Loader2 } from "lucide-react";

import AppRoutes from "./routes/AppRoutes";
import { store, type AppDispatch, type RootState } from "./store/store";
import { refreshUser } from "./store/slices/adminAuthSlice";
import { disconnectSocket, initSocket } from "./services/socket";

// ✅ PWA
import { usePWAInstall } from "./hooks/usePWAInstall";
import InstallModal from "./hooks/InstallModal";

/* =====================================================
   APP CONTENT
===================================================== */

const AppContent = () => {
  const dispatch = useDispatch<AppDispatch>();

  const socketInitialized = useRef(false);
  const authChecked = useRef(false);

  const { user, isInitialized } = useSelector((state: RootState) => state.auth);

  // ✅ PWA STATE
  const { isInstallable, installApp, isIOS } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);

  /* =====================================================
      AUTH SESSION RESTORE
  ===================================================== */
  useEffect(() => {
    if (!authChecked.current) {
      authChecked.current = true;
      dispatch(refreshUser());
    }
  }, [dispatch]);

  /* =====================================================
      SOCKET MANAGEMENT
  ===================================================== */
  useEffect(() => {
    if (!user?._id) {
      disconnectSocket();
      socketInitialized.current = false;
      return;
    }

    if (!socketInitialized.current) {
      initSocket(user._id);
      socketInitialized.current = true;
    }
  }, [user]);

  /* =====================================================
      PWA INSTALL MODAL (SMART TRIGGER)
  ===================================================== */
  useEffect(() => {
    // Prevent showing multiple times
    const alreadyShown = localStorage.getItem("pwaPromptShown");
    if (alreadyShown) return;

    const timer = setTimeout(() => {
      setShowModal(true);
      localStorage.setItem("pwaPromptShown", "true");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  /* =====================================================
      LOADING STATE
  ===================================================== */
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-[#060b13] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#c5a059]" size={40} />
        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em]">
          Initializing...
        </p>
      </div>
    );
  }

  return (
    <>
      <AppRoutes />

      {/* ✅ PWA INSTALL MODAL */}
      <InstallModal
        isOpen={showModal && (isInstallable || isIOS)}
        onInstall={installApp}
        onClose={() => setShowModal(false)}
        isIOS={isIOS}
      />
    </>
  );
};

/* =====================================================
   ROOT APP
===================================================== */

const App = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: "8px",
              background: "#333",
              color: "#fff",
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  );
};

export default App;