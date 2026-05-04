import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchTransactions = createAsyncThunk('tx/fetchAll', async (params, { rejectWithValue }) => {
  try { return (await api.get('/api/transactions', { params })).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed'); }
});

export const fetchAccountTx = createAsyncThunk('tx/fetchByAccount', async ({ accountId, params }, { rejectWithValue }) => {
  try { return (await api.get(`/api/transactions/account/${accountId}`, { params })).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed'); }
});

export const transfer = createAsyncThunk('tx/transfer', async (body, { rejectWithValue }) => {
  try { return (await api.post('/api/transactions/transfer', body)).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Transfer failed'); }
});

const slice = createSlice({
  name: 'transactions',
  initialState: { list: [], totalPages: 0, currentPage: 0, loading: false, transferLoading: false, error: null, transferSuccess: false },
  reducers: {
    clearError: s => { s.error = null; },
    clearTransferSuccess: s => { s.transferSuccess = false; },
  },
  extraReducers: (b) => {
    b.addCase(fetchTransactions.pending, s => { s.loading = true; })
     .addCase(fetchTransactions.fulfilled, (s, { payload }) => {
       s.loading = false;
       s.list = payload.content ?? payload;
       s.totalPages = payload.totalPages ?? 1;
       s.currentPage = payload.number ?? 0;
     })
     .addCase(fetchTransactions.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
     .addCase(fetchAccountTx.pending, s => { s.loading = true; })
     .addCase(fetchAccountTx.fulfilled, (s, { payload }) => {
       s.loading = false;
       s.list = payload.content ?? payload;
       s.totalPages = payload.totalPages ?? 1;
     })
     .addCase(fetchAccountTx.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
     .addCase(transfer.pending, s => { s.transferLoading = true; s.error = null; s.transferSuccess = false; })
     .addCase(transfer.fulfilled, s => { s.transferLoading = false; s.transferSuccess = true; })
     .addCase(transfer.rejected, (s, { payload }) => { s.transferLoading = false; s.error = payload; });
  },
});

export const { clearError, clearTransferSuccess } = slice.actions;
export default slice.reducer;