import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const login = createAsyncThunk('auth/login', async (creds, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/users/login', creds);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  } catch (e) { return rejectWithValue(e.response?.data?.message || 'Login failed'); }
});

export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/api/users/register', body);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  } catch (e) { return rejectWithValue(e.response?.data?.message || 'Registration failed'); }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: localStorage.getItem('token'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.token = null; state.user = null;
      localStorage.removeItem('token'); localStorage.removeItem('user');
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, s => { s.loading = true; s.error = null; })
     .addCase(login.fulfilled, (s, { payload }) => { s.loading = false; s.token = payload.token; s.user = payload.user; })
     .addCase(login.rejected, (s, { payload }) => { s.loading = false; s.error = payload; })
     .addCase(register.pending, s => { s.loading = true; s.error = null; })
     .addCase(register.fulfilled, (s, { payload }) => { s.loading = false; s.token = payload.token; s.user = payload.user; })
     .addCase(register.rejected, (s, { payload }) => { s.loading = false; s.error = payload; });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;