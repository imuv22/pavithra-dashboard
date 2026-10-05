import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// TODO: point this at your backend. If your helper/Api.js already exports a
// configured axios instance / base URL, import and use that instead.
const BASE_URL = process.env.REACT_APP_API_URL || "";
const authConfig = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});
 
// Backend is expected to accept multipart/form-data: title, description, image
const toFormData = ({ title, description, image }) => {
  const fd = new FormData();
  fd.append("title", title);
  fd.append("description", description);
  if (image instanceof File) fd.append("image", image);
  return fd;
};

const errMsg = (e) => e?.response?.data?.message || e.message || "Something went wrong";

export const fetchOffers = createAsyncThunk("offers/fetch", async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get(`${BASE_URL}/offers`, authConfig());
    return res.data?.data || res.data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const addOffer = createAsyncThunk("offers/add", async (payload, { rejectWithValue }) => {
  try {
    const res = await axios.post(`${BASE_URL}/offers`, toFormData(payload), authConfig());
    return res.data?.data || res.data;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const updateOffer = createAsyncThunk(
  "offers/update",
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const res = await axios.put(`${BASE_URL}/offers/${id}`, toFormData(payload), authConfig());
      return res.data?.data || res.data;
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  }
);

export const deleteOffer = createAsyncThunk("offers/delete", async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`${BASE_URL}/offers/${id}`, authConfig());
    return id;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

const offersSlice = createSlice({
  name: "offers",
  initialState: { list: [], loading: false, saving: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOffers.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
      .addCase(fetchOffers.fulfilled, (s, a) => {
        s.loading = false;
        s.list = Array.isArray(a.payload) ? a.payload : [];
      })
      .addCase(fetchOffers.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      })
      .addCase(addOffer.pending, (s) => {
        s.saving = true;
      })
      .addCase(addOffer.fulfilled, (s, a) => {
        s.saving = false;
        s.list.unshift(a.payload);
      })
      .addCase(addOffer.rejected, (s, a) => {
        s.saving = false;
        s.error = a.payload;
      })
      .addCase(updateOffer.pending, (s) => {
        s.saving = true;
      })
      .addCase(updateOffer.fulfilled, (s, a) => {
        s.saving = false;
        const i = s.list.findIndex((o) => o._id === a.payload._id || o.id === a.payload.id);
        if (i !== -1) s.list[i] = a.payload;
      })
      .addCase(updateOffer.rejected, (s, a) => {
        s.saving = false;
        s.error = a.payload;
      })
      .addCase(deleteOffer.pending, (s) => {
        s.saving = true;
      })
      .addCase(deleteOffer.fulfilled, (s, a) => {
        s.saving = false;
        s.list = s.list.filter((o) => (o._id || o.id) !== a.payload);
      })
      .addCase(deleteOffer.rejected, (s, a) => {
        s.saving = false;
        s.error = a.payload;
      });
  },
});

export default offersSlice.reducer;