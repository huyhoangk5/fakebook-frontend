import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { postApi } from '../services/postApi';

export interface PostResponse {
  id: number;
  content: string;
  mediaUrls: string[];
  userId: number;
  username: string;
  userFullName: string;
  userAvatarUrl?: string;
  privacyStatus: string;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  isLiked: boolean;
  isSaved: boolean;
  reactionType?: string;
  topReactionTypes: string[];
  sharedPost?: PostResponse;
}

interface PostState {
  feedPosts: PostResponse[];
  userPosts: PostResponse[];
  savedPosts: PostResponse[];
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

export const shareExistingPost = createAsyncThunk('post/share', async ({ postId, data }: { postId: number; data: any }, { rejectWithValue }) => {
  try {
    const response = await postApi.sharePost(postId, data);
    return response.data.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Chia sẻ thất bại');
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

      // Create post
      .addCase(createNewPost.fulfilled, (state, action: PayloadAction<any>) => {
        state.feedPosts.unshift(action.payload);
        state.userPosts.unshift(action.payload);
      })

      .addCase(shareExistingPost.fulfilled, (state, action: PayloadAction<any>) => {
        state.feedPosts.unshift(action.payload);
        state.userPosts.unshift(action.payload);
      })

      // Toggle reaction
      .addCase(toggleReactionPost.fulfilled, (state, action) => {
        const { postId, updatedPost } = action.payload;
        for (const list of [state.feedPosts, state.userPosts, state.savedPosts]) {
          const index = list.findIndex(p => p.id === postId);
          if (index !== -1) {
            list[index] = { ...list[index], ...updatedPost };
          }
        }
      })

      // Toggle save
      .addCase(toggleSavePost.fulfilled, (state, action) => {
        const { postId, updatedPost } = action.payload;
        for (const list of [state.feedPosts, state.userPosts]) {
          const index = list.findIndex(p => p.id === postId);
          if (index !== -1) {
            list[index] = { ...list[index], ...updatedPost };
          }
        }
        if (updatedPost.isSaved) {
          const existsInSaved = state.savedPosts.some(p => p.id === postId);
          if (!existsInSaved) {
            state.savedPosts.unshift(updatedPost);
          }
        } else {
          state.savedPosts = state.savedPosts.filter(p => p.id !== postId);
        }
      })

      // Update post
      .addCase(updateExistingPost.fulfilled, (state, action: PayloadAction<any>) => {
        for (const list of [state.feedPosts, state.userPosts, state.savedPosts]) {
          const index = list.findIndex(p => p.id === action.payload.id);
          if (index !== -1) list[index] = action.payload;
        }
      })

      // Delete post
      .addCase(deleteExistingPost.fulfilled, (state, action: PayloadAction<number>) => {
        state.feedPosts = state.feedPosts.filter(p => p.id !== action.payload);
        state.userPosts = state.userPosts.filter(p => p.id !== action.payload);
        state.savedPosts = state.savedPosts.filter(p => p.id !== action.payload);
      })

      // addMatcher MUST come after all addCase calls (RTK rule)
      .addMatcher(
        (action) => action.type === 'comment/create/fulfilled',
        (state, action: any) => {
          const { postId } = action.payload;
          for (const list of [state.feedPosts, state.userPosts, state.savedPosts]) {
            const index = list.findIndex(p => p.id === postId);
            if (index !== -1) {
              list[index].commentCount += 1;
            }
          }
        }
      )
      .addMatcher(
        (action) => action.type === 'comment/delete/fulfilled',
        (state, action: any) => {
          const { postId } = action.payload;
          for (const list of [state.feedPosts, state.userPosts, state.savedPosts]) {
            const index = list.findIndex(p => p.id === postId);
            if (index !== -1 && list[index].commentCount > 0) {
              list[index].commentCount -= 1;
            }
          }
        }
      );
  },
});

export const { clearPosts } = postSlice.actions;
export default postSlice.reducer;
