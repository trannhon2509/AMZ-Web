/**
 * Posts Slice - Quản lý bài viết
 * Gộp từ: postSlice, postServiceSlice
 */
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Danh sách bài viết
  items: [],
  
  // Bài viết đang chỉnh sửa
  editingPost: null,
  
  // Trạng thái loading
  loading: false,
};

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    // Set danh sách bài viết
    setPosts: (state, action) => {
      state.items = action.payload;
    },
    
    // Thêm bài viết mới
    addPost: (state, action) => {
      state.items.unshift(action.payload);
    },
    
    // Cập nhật bài viết
    updatePost: (state, action) => {
      const { id, data } = action.payload;
      const index = state.items.findIndex(post => post.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...data };
      }
    },
    
    // Xóa bài viết
    deletePost: (state, action) => {
      state.items = state.items.filter(post => post.id !== action.payload);
    },
    
    // Xóa tất cả bài viết
    clearPosts: (state) => {
      state.items = [];
    },
    
    // Set bài viết đang chỉnh sửa
    setEditingPost: (state, action) => {
      state.editingPost = action.payload;
    },
    
    // Cập nhật bài viết đang chỉnh sửa
    updateEditingPost: (state, action) => {
      if (state.editingPost) {
        state.editingPost = { ...state.editingPost, ...action.payload };
      }
    },
    
    // Xóa bài viết đang chỉnh sửa
    clearEditingPost: (state) => {
      state.editingPost = null;
    },
    
    // Set trạng thái loading
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    
    // Reset toàn bộ state
    resetPosts: () => initialState,
  },
});

// Selectors
export const selectPosts = (state) => state.posts.items;
export const selectEditingPost = (state) => state.posts.editingPost;
export const selectPostsLoading = (state) => state.posts.loading;
export const selectPostById = (id) => (state) => 
  state.posts.items.find(post => post.id === id);

export const {
  setPosts,
  addPost,
  updatePost,
  deletePost,
  clearPosts,
  setEditingPost,
  updateEditingPost,
  clearEditingPost,
  setLoading,
  resetPosts,
} = postsSlice.actions;

export default postsSlice.reducer;
