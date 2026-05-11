import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { postApi } from '../services/postApi';

interface PostState {
  feedPosts: any[];
  userPosts: any[];
  savedPosts: any[];
  loading: boolean;
  error: string | null;
}

const initialState: PostState = {
  feedPosts: [],
  userPosts: [],
  savedPosts: [],
  loading: false,
  error: null,
};

export const fetchAllPosts = createAsyncThunk('post/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await postApi.getAllPosts();
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Không thể tải bài viết');
  }
});

export const fetchSavedPosts = createAsyncThunk('post/fetchSaved', async (_, { rejectWithValue }) => {
  try {
    const response = await postApi.getSavedPosts();
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Không thể tải bài viết đã lưu');
  }
});

export const fetchUserPosts = createAsyncThunk('post/fetchUserPosts', async (username: string, { rejectWithValue }) => {
  try {
    const response = await postApi.getUserPosts(username);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Lấy bài viết người dùng thất bại');
  }
});

export const createNewPost = createAsyncThunk('post/create', async (data: any, { rejectWithValue }) => {
  try {
    const response = await postApi.createPost(data);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Đăng bài thất bại');
  }
});

export const toggleReactionPost = createAsyncThunk('post/toggleReaction', async ({ postId, type }: { postId: number; type: string }, { rejectWithValue }) => {
  try {
    const response = await postApi.toggleReaction(postId, type);
    // Server trả về PostResponse với count và reaction state chính xác
    return { postId, updatedPost: response.data.data };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Thao tác thất bại');
  }
});

export const toggleSavePost = createAsyncThunk('post/toggleSave', async (postId: number, { rejectWithValue }) => {
  try {
    const response = await postApi.toggleSavePost(postId);
    // Server trả về PostResponse với isSaved chính xác
    return { postId, updatedPost: response.data.data };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Thao tác thất bại');
  }
});

export const updateExistingPost = createAsyncThunk('post/update', async ({ id, data }: { id: number; data: any }, { rejectWithValue }) => {
  try {
    const response = await postApi.updatePost(id, data);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Cập nhật thất bại');
  }
});

export const deleteExistingPost = createAsyncThunk('post/delete', async (postId: number, { rejectWithValue }) => {
  try {
    await postApi.deletePost(postId);
    return postId;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Xóa thất bại');
  }
});

const postSlice = createSlice({
  name: 'post',
  initialState,
  reducers: {
    clearPosts: (state) => {
      state.userPosts = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Feed
      .addCase(fetchAllPosts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllPosts.fulfilled, (state, action: PayloadAction<any[]>) => {
        state.loading = false;
        state.feedPosts = action.payload;
      })
      .addCase(fetchAllPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // User posts
      .addCase(fetchUserPosts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserPosts.fulfilled, (state, action: PayloadAction<any[]>) => {
        state.loading = false;
        state.userPosts = action.payload;
      })
      .addCase(fetchUserPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Saved posts
      .addCase(fetchSavedPosts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSavedPosts.fulfilled, (state, action: PayloadAction<any[]>) => {
        state.loading = false;
        state.savedPosts = action.payload;
      })
      .addCase(fetchSavedPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Create post: add to both feed and userPosts
      .addCase(createNewPost.fulfilled, (state, action: PayloadAction<any>) => {
        state.feedPosts.unshift(action.payload);
        state.userPosts.unshift(action.payload);
      })

      // Toggle reaction: update the post in ALL lists to keep them in sync
      .addCase(toggleReactionPost.fulfilled, (state, action) => {
        const { postId, updatedPost } = action.payload;
        // Dùng data thực từ server để đảm bảo count luôn chính xác
        for (const list of [state.feedPosts, state.userPosts, state.savedPosts]) {
          const index = list.findIndex(p => p.id === postId);
          if (index !== -1) {
            // Giữ lại các field UI-only không có trong response nếu cần
            list[index] = { ...list[index], ...updatedPost };
          }
        }
      })

      // Toggle save: update in ALL lists using server response
      // Nếu isSaved = false sau toggle → xóa khỏi savedPosts list
      .addCase(toggleSavePost.fulfilled, (state, action) => {
        const { postId, updatedPost } = action.payload;
        // Cập nhật feedPosts và userPosts
        for (const list of [state.feedPosts, state.userPosts]) {
          const index = list.findIndex(p => p.id === postId);
          if (index !== -1) {
            list[index] = { ...list[index], ...updatedPost };
          }
        }
        // savedPosts: nếu vừa bỏ lưu thì xóa khỏi list, nếu vừa lưu thì thêm vào
        if (updatedPost.isSaved) {
          // Thêm vào savedPosts nếu chưa có
          const existsInSaved = state.savedPosts.some(p => p.id === postId);
          if (!existsInSaved) {
            state.savedPosts.unshift(updatedPost);
          }
        } else {
          // Xóa khỏi savedPosts
          state.savedPosts = state.savedPosts.filter(p => p.id !== postId);
        }
      })

      // Update post: update in ALL lists
      .addCase(updateExistingPost.fulfilled, (state, action: PayloadAction<any>) => {
        for (const list of [state.feedPosts, state.userPosts, state.savedPosts]) {
          const index = list.findIndex(p => p.id === action.payload.id);
          if (index !== -1) list[index] = action.payload;
        }
      })

      // Delete post: remove from ALL lists
      .addCase(deleteExistingPost.fulfilled, (state, action: PayloadAction<number>) => {
        state.feedPosts = state.feedPosts.filter(p => p.id !== action.payload);
        state.userPosts = state.userPosts.filter(p => p.id !== action.payload);
        state.savedPosts = state.savedPosts.filter(p => p.id !== action.payload);
      });
  },
});

export const { clearPosts } = postSlice.actions;
export default postSlice.reducer;
