import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { api } from "../../api/axios";

/* =====================================================
    TYPES
===================================================== */

export interface Judge {
  _id: string;
  name: string;
  title: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
}

export interface Presentation {
  _id: string;
  title: string;
  fileUrl: string;
  fileType: string;
  publicId: string;
  resourceType: string; // Updated to match backend
  uploadedAt: string;
}

export interface ProgramItem {
  _id?: string;
  time?: string;
  event?: string;
  location?: string;
  iconType?: string;
}

export interface ProgramData {
  items: ProgramItem[];
  scheduledRelease: string | null;
  programFileUrl?: string;
  programFilePublicId?: string;
  programFileResourceType?: string; // Updated to match backend
  isLocked?: boolean; 
}

interface CeremonyState {
  judges: Judge[];
  presentations: Presentation[];
  program: ProgramData; 
  loading: boolean;
  error: string | null;
  success: boolean;
}

const initialState: CeremonyState = {
  judges: [],
  presentations: [],
  program: {
    items: [],
    scheduledRelease: null,
  },
  loading: false,
  error: null,
  success: false,
};

/* =====================================================
    ASYNC THUNKS
===================================================== */

export const fetchCeremonyInfo = createAsyncThunk<
  any,
  void,
  { rejectValue: string }
>("ceremony/fetchAll", async (_, thunkAPI) => {
  try {
    const response = await api.get(`/oath/court-info/`);
    return response.data;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to fetch ceremony data",
    );
  }
});

export const addJudgeBio = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>("ceremony/addJudge", async (formData, thunkAPI) => {
  try {
    const response = await api.post(`/oath/court-info/bios`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to add judge profile",
    );
  }
});

export const addPresentation = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>("ceremony/addPresentation", async (formData, thunkAPI) => {
  try {
    const response = await api.post(`/oath/court-info/presentations`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to upload presentation",
    );
  }
});

// UPDATED: Now uses FormData to support file uploads for the program
export const updateProgram = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>("ceremony/updateProgram", async (formData, thunkAPI) => {
  try {
    const response = await api.put(`/oath/court-info/program`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to update program",
    );
  }
});

// UPDATED: URL simplified to match backend /:type/:id
export const deleteCeremonyItem = createAsyncThunk<
  any,
  { type: "judges" | "presentations"; id: string },
  { rejectValue: string }
>("ceremony/deleteItem", async ({ type, id }, thunkAPI) => {
  try {
    const response = await api.delete(`/oath/court-info/${type}/${id}`);
    return response.data;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to delete item",
    );
  }
});

/* =====================================================
    SLICE
===================================================== */

const ceremonySlice = createSlice({
  name: "ceremony",
  initialState,
  reducers: {
    resetCeremonyStatus: (state) => {
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCeremonyInfo.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCeremonyInfo.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.judges = action.payload.judges || [];
        state.presentations = action.payload.presentations || [];
        state.program = action.payload.program || initialState.program;
      })
      .addMatcher(
        (action) => action.type.endsWith("/fulfilled") && action.type !== "ceremony/fetchAll/fulfilled",
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.success = true;
          // Handle cases where data is nested in .data or directly in the payload
          const data = action.payload.data || action.payload;
          state.judges = data.judges ?? state.judges;
          state.presentations = data.presentations ?? state.presentations;
          state.program = data.program ?? state.program;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith("/rejected"),
        (state, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload || "An unexpected error occurred";
        }
      )
      .addMatcher(
        (action) => action.type.endsWith("/pending") && action.type !== "ceremony/fetchAll/pending",
        (state) => {
          state.loading = true;
          state.error = null;
          state.success = false;
        }
      );
  },
});

export const { resetCeremonyStatus } = ceremonySlice.actions;
export default ceremonySlice.reducer;