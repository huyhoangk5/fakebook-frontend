import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { commentApi } from '../services/commentApi';

interface CommentState {
  // Map postId -> comments array
  commentsByPost: Record<number, any[]>;
  loadingByPost: Record<number, boolean>;
}

const initialState: CommentState = {
  commentsByPost: {},
  loadingByPost: {},
};

export const fetchComments = createAsyncThunk(
  'comment/fetchByPost',
  async (postId: number, { rejectWithValue }) => {
    try {
      const response = await commentApi.getComments(postId);
      return { postId, comments: response.data.data };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Không thể tải bình luận');
    }
  }
);

export const createComment = createAsyncThunk(
  'comment/create',
  async ({ postId, content, parentId, mentionedUserIds }: { postId: number; content: string; parentId?: number | null; mentionedUserIds?: number[] }, { rejectWithValue }) => {
    try {
      const response = await commentApi.createComment(postId, { content, parentId, mentionedUserIds });
      return { postId, comment: response.data.data };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Bình luận thất bại');
    }
  }
);

export const updateComment = createAsyncThunk(
  'comment/update',
  async ({ postId, commentId, content }: { postId: number; commentId: number; content: string }, { rejectWithValue }) => {
    try {
      const response = await commentApi.updateComment(commentId, { content });
      return { postId, comment: response.data.data };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Cập nhật thất bại');
    }
  }
);

export const deleteComment = createAsyncThunk(
  'comment/delete',
  async ({ postId, commentId }: { postId: number; commentId: number }, { rejectWithValue }) => {
    try {
      await commentApi.deleteComment(commentId);
      return { postId, commentId };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Xóa thất bại');
    }
  }
);

export const toggleCommentReaction = createAsyncThunk(
  'comment/toggleReaction',
  async ({ postId, commentId, type }: { postId: number; commentId: number; type: string }, { rejectWithValue }) => {
    try {
      const response = await commentApi.toggleReaction(commentId, type);
      return { postId, commentId, updatedComment: response.data.data };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Thao tác thất bại');
    }
  }
);

// Helper: update a comment (or reply) inside a list by id
function updateCommentInList(comments: any[], updatedComment: any): any[] {
  return comments.map(c => {
    if (c.id === updatedComment.id) return updatedComment;
    if (c.replies?.length) {
      return { ...c, replies: updateCommentInList(c.replies, updatedComment) };
    }
    return c;
  });
}

// Helper: delete a comment (or reply) from list by id
function deleteCommentFromList(comments: any[], commentId: number): any[] {
  return comments
    .filter(c => c.id !== commentId)
    .map(c => ({
      ...c,
      replies: c.replies ? deleteCommentFromList(c.replies, commentId) : [],
    }));
}

const commentSlice = createSlice({
  name: 'comment',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchComments.pending, (state, action) => {
        state.loadingByPost[action.meta.arg] = true;
      })
      .addCase(fetchComments.fulfilled, (state, action: PayloadAction<{ postId: number; comments: any[] }>) => {
        state.loadingByPost[action.payload.postId] = false;
        state.commentsByPost[action.payload.postId] = action.payload.comments;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.loadingByPost[action.meta.arg] = false;
      })

      .addCase(createComment.fulfilled, (state, action) => {
        const { postId, comment } = action.payload;
        if (!state.commentsByPost[postId]) state.commentsByPost[postId] = [];
        
        if (comment.parentId) {
          // Hàm đệ quy tìm parent và thêm vào replies
          const addReplyRecursively = (list: any[]): any[] => {
            return list.map(c => {
              if (c.id === comment.parentId) {
                return { ...c, replies: [...(c.replies || []), comment] };
              }
              if (c.replies && c.replies.length > 0) {
                return { ...c, replies: addReplyRecursively(c.replies) };
              }
              return c;
            });
          };
          state.commentsByPost[postId] = addReplyRecursively(state.commentsByPost[postId]);
        } else {
          state.commentsByPost[postId] = [...state.commentsByPost[postId], comment];
        }
      })

      .addCase(updateComment.fulfilled, (state, action) => {
        const { postId, comment } = action.payload;
        if (state.commentsByPost[postId]) {
          state.commentsByPost[postId] = updateCommentInList(state.commentsByPost[postId], comment);
        }
      })

      .addCase(deleteComment.fulfilled, (state, action) => {
        const { postId, commentId } = action.payload;
        if (state.commentsByPost[postId]) {
          state.commentsByPost[postId] = deleteCommentFromList(state.commentsByPost[postId], commentId);
        }
      })

      .addCase(toggleCommentReaction.fulfilled, (state, action) => {
        const { postId, updatedComment } = action.payload;
        if (state.commentsByPost[postId]) {
          state.commentsByPost[postId] = updateCommentInList(state.commentsByPost[postId], updatedComment);
        }
      });
  },
});

export default commentSlice.reducer;
