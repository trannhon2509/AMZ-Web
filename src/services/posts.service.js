/**
 * Posts Service - Quản lý bài viết
 */
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { postsService } from './firestore.service';
import {
  setPosts,
  addPost as addPostAction,
  updatePost as updatePostAction,
  deletePost as deletePostAction,
  setEditingPost,
  clearEditingPost,
  selectPosts,
  selectEditingPost,
} from '../store/slices/postsSlice';

// Cache config
const CACHE_KEY = 'posts_last_fetched';
const CACHE_DURATION = 30 * 1000; // 30 seconds

/**
 * Hook quản lý bài viết
 */
export const usePosts = () => {
  const dispatch = useDispatch();
  const posts = useSelector(selectPosts);
  const editingPost = useSelector(selectEditingPost);

  /**
   * Kiểm tra cache có còn valid không
   */
  const isCacheValid = useCallback(() => {
    const lastFetched = localStorage.getItem(CACHE_KEY);
    if (!lastFetched) return false;
    return Date.now() - parseInt(lastFetched, 10) < CACHE_DURATION;
  }, []);

  /**
   * Cập nhật cache timestamp
   */
  const updateCacheTimestamp = useCallback(() => {
    localStorage.setItem(CACHE_KEY, Date.now().toString());
  }, []);

  /**
   * Lấy tất cả bài viết
   */
  const fetchPosts = useCallback(async (forceRefresh = false) => {
    // Sử dụng cache nếu có
    if (!forceRefresh && posts.length > 0 && isCacheValid()) {
      return posts;
    }

    const allPosts = await postsService.getAll();
    dispatch(setPosts(allPosts));
    updateCacheTimestamp();
    return allPosts;
  }, [dispatch, posts, isCacheValid, updateCacheTimestamp]);

  /**
   * Lấy bài viết theo ID
   */
  const getPostById = useCallback(async (id) => {
    // Tìm trong store trước
    const cached = posts.find(p => p.id === id);
    if (cached) return cached;

    // Fetch từ Firestore
    return await postsService.getById(id);
  }, [posts]);

  /**
   * Thêm bài viết mới
   */
  const addPost = useCallback(async (data) => {
    const id = await postsService.add(data);
    dispatch(addPostAction({ id, ...data }));
    return id;
  }, [dispatch]);

  /**
   * Cập nhật bài viết
   */
  const updatePost = useCallback(async (id, data) => {
    await postsService.update(id, data);
    dispatch(updatePostAction({ id, data }));
  }, [dispatch]);

  /**
   * Xóa bài viết
   */
  const deletePost = useCallback(async (id) => {
    await postsService.delete(id);
    dispatch(deletePostAction(id));
  }, [dispatch]);

  /**
   * Set bài viết đang chỉnh sửa
   */
  const startEditing = useCallback((post) => {
    dispatch(setEditingPost(post));
  }, [dispatch]);

  /**
   * Clear bài viết đang chỉnh sửa
   */
  const stopEditing = useCallback(() => {
    dispatch(clearEditingPost());
  }, [dispatch]);

  return {
    // State
    posts,
    editingPost,

    // Fetching
    fetchPosts,
    getPostsWithStore: fetchPosts, // Alias for backward compatibility
    getPostById,

    // CRUD
    addPost,
    updatePost,
    deletePost,

    // Editing
    startEditing,
    stopEditing,
  };
};

// Alias for backward compatibility
export const usePostService = usePosts;

export default usePosts;
