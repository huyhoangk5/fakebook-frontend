import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import friendApi from '../services/friendApi';
import type { UserResponse } from '../types/UserResponse';

interface FriendState {
  friends: UserResponse[];
  pendingRequests: UserResponse[];
  loading: boolean;
  error: string | null;
}

const initialState: FriendState = {
  friends: [],
  pendingRequests: [],
  loading: false,
  error: null,
};

export const fetchFriends = createAsyncThunk(
  'friend/fetchFriends',
  async (userId: number, { rejectWithValue }) => {
    try {
      const response = await friendApi.getFriends(userId);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch friends');
    }
  }
);

export const fetchPendingRequests = createAsyncThunk(
  'friend/fetchPendingRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await friendApi.getPendingRequests();
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pending requests');
    }
  }
);

const friendSlice = createSlice({
  name: 'friend',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFriends.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchFriends.fulfilled, (state, action) => {
        state.loading = false;
        state.friends = action.payload;
      })
      .addCase(fetchFriends.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchPendingRequests.fulfilled, (state, action) => {
        state.pendingRequests = action.payload;
      });
  },
});

export default friendSlice.reducer;
