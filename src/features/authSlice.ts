import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../services/authApi';

interface AuthState {
  user: any | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token'),
  refreshToken: localStorage.getItem('refreshToken'),
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,
};

export const login = createAsyncThunk('auth/login', async (credentials: any, { rejectWithValue }) => {
  try {
    const response = await authApi.login(credentials);
    return response.data.data;
  } catch (err: any) {
    const errorData = err.response?.data;
    if (errorData?.data && typeof errorData.data === 'object') {
      const fieldErrors = Object.values(errorData.data).join('. ');
      return rejectWithValue(fieldErrors || errorData.message || 'Đăng nhập thất bại');
    }
    return rejectWithValue(errorData?.message || 'Đăng nhập thất bại');
  }
});

export const register = createAsyncThunk('auth/register', async (userData: any, { rejectWithValue }) => {
  try {
    const response = await authApi.register(userData);
    return response.data.data;
  } catch (err: any) {
    const errorData = err.response?.data;
    if (errorData?.data && typeof errorData.data === 'object') {
      const fieldErrors = Object.values(errorData.data).join('. ');
      return rejectWithValue(fieldErrors || errorData.message || 'Đăng ký thất bại');
    }
    return rejectWithValue(errorData?.message || 'Đăng ký thất bại');
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const response = await authApi.getMe();
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Không thể lấy thông tin người dùng');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    },
    updateUserAvatar: (state, action: PayloadAction<string>) => {
      if (state.user) {
        state.user.avatarUrl = action.payload;
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.user = {
          id: action.payload.id,
          username: action.payload.username,
          fullName: action.payload.fullName,
          avatarUrl: action.payload.avatarUrl || null,
        };
        
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('refreshToken', action.payload.refreshToken);
        localStorage.setItem('user', JSON.stringify(state.user));
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.refreshToken = action.payload.refreshToken;
        state.user = {
          id: action.payload.id,
          username: action.payload.username,
          fullName: action.payload.fullName,
          avatarUrl: action.payload.avatarUrl || null,
        };
        
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('refreshToken', action.payload.refreshToken);
        localStorage.setItem('user', JSON.stringify(state.user));
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchMe.fulfilled, (state, action: PayloadAction<any>) => {
        state.user = {
          id: action.payload.id,
          username: action.payload.username,
          fullName: action.payload.fullName,
          avatarUrl: action.payload.avatarUrl || null,
        };
        localStorage.setItem('user', JSON.stringify(state.user));
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.refreshToken = null;
        state.isAuthenticated = false;
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      });
  },
});

export const { logout, updateUserAvatar } = authSlice.actions;
export default authSlice.reducer;
