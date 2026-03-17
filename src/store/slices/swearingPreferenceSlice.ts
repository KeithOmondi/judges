import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { api } from "../../api/axios";

/* =====================================================
    UPDATED TYPES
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
  uploadedAt: string;
}

export interface ProgramItem {
  _id?: string;
  time: string;
  event: string;
  location: string;
}

// New interface reflecting the updated Model
export interface ProgramData {
  items: ProgramItem[];
  scheduledRelease: string | null;
  programFileUrl?: string;
  programFilePublicId?: string;
  isLocked?: boolean; // UI helper from backend
}

interface CeremonyState {
  judges: Judge[];
  presentations: Presentation[];
  program: ProgramData; // Now an object, not an array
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
    const response = await api.get("/oath/court-info");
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
    const response = await api.post("/oath/court-info/bios", formData, {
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
    const response = await api.post(
      "/oath/court-info/presentations",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to upload resource",
    );
  }
});

// Updated to accept FormData for PDF + JSON items + Date
export const updateProgram = createAsyncThunk<
  any,
  FormData,
  { rejectValue: string }
>("ceremony/updateProgram", async (formData, thunkAPI) => {
  try {
    const response = await api.put("/oath/court-info/program", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error: any) {
    return thunkAPI.rejectWithValue(
      error.response?.data?.message || "Failed to update program",
    );
  }
});

export const deleteCeremonyItem = createAsyncThunk<
  any,
  { type: string; id: string; publicId: string },
  { rejectValue: string }
>("ceremony/deleteItem", async ({ type, id, publicId }, thunkAPI) => {
  try {
    const cleanPublicId = publicId || "na";
    const response = await api.delete(
      `/oath/court-info/${type}/${id}/${cleanPublicId}`,
    );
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
    resetCeremonyStatus: (state: CeremonyState) => {
      state.success = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCeremonyInfo.pending, (state: CeremonyState) => {
        state.loading = true;
      })
      .addCase(
        fetchCeremonyInfo.fulfilled,
        (state: CeremonyState, action: PayloadAction<any>) => {
          state.loading = false;
          state.judges = action.payload.judges || [];
          state.presentations = action.payload.presentations || [];
          // Ensure program is an object
          state.program = action.payload.program || initialState.program;
        },
      )
      // Generic Success Handler
      .addMatcher(
        (action) =>
          action.type.endsWith("/fulfilled") &&
          action.type !== "ceremony/fetchAll/fulfilled",
        (state: CeremonyState, action: PayloadAction<any>) => {
          state.loading = false;
          state.success = true;
          if (action.payload) {
            state.judges = action.payload.judges ?? state.judges;
            state.presentations = action.payload.presentations ?? state.presentations;
            state.program = action.payload.program ?? state.program;
          }
        },
      )
      // Generic Error Handler
      .addMatcher(
        (action) => action.type.endsWith("/rejected"),
        (state: CeremonyState, action: PayloadAction<any>) => {
          state.loading = false;
          state.error = action.payload;
        },
      )
      // Generic Pending Handler
      .addMatcher(
        (action) =>
          action.type.endsWith("/pending") &&
          action.type !== "ceremony/fetchAll/pending",
        (state: CeremonyState) => {
          state.loading = true;
          state.error = null;
          state.success = false;
        },
      );
  },
});

export const { resetCeremonyStatus } = ceremonySlice.actions;
export default ceremonySlice.reducer;