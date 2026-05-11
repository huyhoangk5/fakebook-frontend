import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { userApi } from '../services/userApi';
import { updateUserAvatar } from './authSlice';

interface ProfileState {
  currentProfile: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProfileState = {
  currentProfile: null,
  loading: false,
  error: null,
};

export const fetchProfile = createAsyncThunk('profile/fetch', async (username: string, { rejectWithValue }) => {
  try {
    console.log('API CALL: Fetching profile for username:', username);
    const response = await userApi.getProfile(username);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Lấy profile thất bại');
  }
});

export const updateAvatar = createAsyncThunk('profile/updateAvatar', async (file: File, { rejectWithValue }) => {
  try {
    const response = await userApi.uploadAvatar(file);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Upload avatar thất bại');
  }
});

export const updateCover = createAsyncThunk('profile/updateCover', async (file: File, { rejectWithValue }) => {
  try {
    const response = await userApi.uploadCover(file);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Upload ảnh bìa thất bại');
  }
});

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfile: (state) => {
      state.currentProfile = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.currentProfile = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(updateAvatar.fulfilled, (state, action: PayloadAction<string>) => {
        if (state.currentProfile) {
          state.currentProfile.avatarUrl = action.payload;
        }
      })
      .addCase(updateCover.fulfilled, (state, action: PayloadAction<string>) => {
        if (state.currentProfile) {
          state.currentProfile.coverUrl = action.payload;
        }
      });
  },
});

export const { clearProfile } = profileSlice.actions;
export default profileSlice.reducer;
