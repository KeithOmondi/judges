import {
  createSlice,
  createAsyncThunk,
  type ActionReducerMapBuilder,
} from "@reduxjs/toolkit";
import { api } from "../../api/axios";

/* ===========================
    TYPES
=========================== */

export interface User {
  _id: string;
  pj: string;
  name: string;
  email: string;
  role: "admin" | "judge" | "guest";
  lastLogin?: string; // 👈 NEW: Added to track last activity
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
  isInitialized: false,
};

/* ===========================
    ASYNC THUNKS
=========================== */

/* ---------- LOGIN ---------- */
export const loginUser = createAsyncThunk<
  User,
  { pj: string },
  { rejectValue: { message: string } }
>("auth/loginUser", async ({ pj }, { rejectWithValue }) => {
  try {
    const res = await api.post("/auth/login", { pj }, { withCredentials: true });
    // This now returns { user: { ..., lastLogin }, ... }
    return res.data.user;
  } catch (err: any) {
    const message = err.response?.data?.message || "Invalid PJ number.";
    return rejectWithValue({ message });
  }
});

/* ---------- SESSION REFRESH ---------- */
export const refreshUser = createAsyncThunk<User, void, { rejectValue: string }>(
  "auth/refreshUser",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.post("/auth/refresh", {}, { withCredentials: true });
      return res.data.user;
    } catch (err: any) {
      /* If the server returns a 401 with "Logged in on another device",
         you can catch that specific message here if needed.
      */
      const message = err.response?.data?.message || "NO_SESSION";
      return rejectWithValue(message);
    }
  }
);

/* ---------- LOGOUT ---------- */
export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await api.post("/auth/logout", {}, { withCredentials: true });
    } catch (err: any) {
      return rejectWithValue("Logout failed.");
    }
  }
);

/* ===========================
    SLICE
=========================== */

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearUser: (state) => {
      state.user = null;
      state.loading = false;
      state.isInitialized = true;
    },
    resetAuthFlags: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder: ActionReducerMapBuilder<AuthState>) => {
    builder
      /* ---------- LOGIN ---------- */
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.error = null;
        state.isInitialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "Login failed";
        state.isInitialized = true;
      })

      /* ---------- REFRESH ---------- */
      .addCase(refreshUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(refreshUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(refreshUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.isInitialized = true;
        // Optional: set error if kicked by another device
        if (action.payload && action.payload !== "NO_SESSION") {
            state.error = action.payload as string;
        }
      })

      /* ---------- LOGOUT ---------- */
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.loading = false;
        state.error = null;
        state.isInitialized = true;
      });
  },
});

export const { clearError, clearUser, resetAuthFlags } = authSlice.actions;
export default authSlice.reducer;