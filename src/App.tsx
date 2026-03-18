import { useEffect, useRef } from "react";
import { BrowserRouter } from "react-router-dom";
import { Provider, useDispatch, useSelector } from "react-redux";
import { Toaster } from "react-hot-toast";

import AppRoutes from "./routes/AppRoutes";
import { store, type AppDispatch, type RootState } from "./store/store";
import { refreshUser } from "./store/slices/adminAuthSlice";
import { disconnectSocket, initSocket } from "./services/socket";
import { Loader2 } from "lucide-react";

/* =====================================================
    APP CONTENT
===================================================== */

const AppContent = () => {
  const dispatch = useDispatch<AppDispatch>();

  const socketInitialized = useRef(false);
  const authChecked = useRef(false);

  const { user, isInitialized } = useSelector((state: RootState) => state.auth);

  /* =====================================================
      AUTH SESSION RESTORE
  ===================================================== */
  /* =====================================================
      AUTH SESSION RESTORE (Refined)
===================================================== */
useEffect(() => {
  // If we already have a user (from a successful login), 
  // we don't need to trigger a refresh check on mount.
  if (user) {
    authChecked.current = true;
    return; 
  }

  if (!authChecked.current) {
    authChecked.current = true;
    dispatch(refreshUser());
  }
}, [dispatch, user]); // Added user to dependency array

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