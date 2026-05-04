import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchAccounts = createAsyncThunk('accounts/fetchAll', async (_, { rejectWithValue }) => {
  try { return (await api.get('/api/accounts')).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed'); }
});

export const createAccount = createAsyncThunk('accounts/create', async (body, { rejectWithValue }) => {
  try { return (await api.post('/api/accounts', body)).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed'); }
});

export const deposit = createAsyncThunk('accounts/deposit', async ({ id, ...body }, { rejectWithValue }) => {
  try { return (await api.post(`/api/accounts/${id}/deposit`, body)).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed'); }
});

export const withdraw = createAsyncThunk('accounts/withdraw', async ({ id, ...body }, { rejectWithValue }) => {
  try { return (await api.post(`/api/accounts/${id}/withdraw`, body)).data; }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed'); }
});

const slice = createSlice({
  name: 'accounts',
  initialState: { list: [], loading: false, actionLoading: false, error: null },
  reducers: { clearError: s => { s.error = null; } },
  extraReducers: (b) => {
    b.addCase(fetchAccounts.pending, s => { s.loading = true; })
     .addCase(fetchAccounts.fulfilled, (s, { payload }) => { s.loading = false; s.list = payload; })
     .addCase(fetchAccounts.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
     .addCase(createAccount.pending, s => { s.actionLoading = true; })
     .addCase(createAccount.fulfilled, (s, { payload }) => { s.actionLoading = false; s.list.push(payload); })
     .addCase(createAccount.rejected, (s, { payload }) => { s.actionLoading = false; s.error = payload; })
     .addCase(deposit.pending, s => { s.actionLoading = true; })
     .addCase(deposit.fulfilled, (s, { payload }) => {
       s.actionLoading = false;
       const i = s.list.findIndex(a => a.id === payload.id);
       if (i !== -1) s.list[i] = payload;
     })
     .addCase(deposit.rejected, (s, { payload }) => { s.actionLoading = false; s.error = payload; })
     .addCase(withdraw.pending, s => { s.actionLoading = true; })
     .addCase(withdraw.fulfilled, (s, { payload }) => {
       s.actionLoading = false;
       const i = s.list.findIndex(a => a.id === payload.id);
       if (i !== -1) s.list[i] = payload;
     })
     .addCase(withdraw.rejected, (s, { payload }) => { s.actionLoading = false; s.error = payload; });
  },
});

export const { clearError } = slice.actions;
export default slice.reducer;