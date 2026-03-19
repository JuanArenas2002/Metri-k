/**
 * API Service Configuration
 * Centralized API client for all backend requests using Axios
 */

import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || '30000');

/**
 * Axios instance with default configuration
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Response interceptor for error handling
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      throw new Error(`API Error: ${error.response.status} ${error.response.statusText || error.message}`);
    } else if (error.request) {
      // Request was made but no response
      throw new Error('No response from server');
    } else {
      // Other errors
      throw new Error(error.message || 'Unknown error');
    }
  }
);

/**
 * API Client Methods
 */
export const api = {
  /**
   * Get author details by ID
   */
  async getAuthorById(authorId: string | number) {
    const response = await axiosInstance.get(`/authors/${authorId}`);
    return response.data;
  },

  /**
   * Get list of authors (paginated)
   */
  async getAuthors(params?: { skip?: number; limit?: number; search?: string }) {
    const response = await axiosInstance.get('/authors', { params });
    return response.data;
  },

  /**
   * Get research group by ID
   */
  async getGroupById(groupId: string | number) {
    const response = await axiosInstance.get(`/groups/${groupId}`);
    return response.data;
  },

  /**
   * Get researchers by group ID
   */
  async getResearchersByGroup(groupId: string | number) {
    const response = await axiosInstance.get(`/groups/${groupId}/researchers`);
    return response.data;
  },

  /**
   * Get metrics/KPIs for a group
   */
  async getGroupMetrics(groupId: string | number) {
    const response = await axiosInstance.get(`/groups/${groupId}/metrics`);
    return response.data;
  },

  /**
   * Get productions/publications for a group
   */
  async getGroupProductions(groupId: string | number, params?: { type?: string; year?: number }) {
    const response = await axiosInstance.get(`/groups/${groupId}/productions`, { params });
    return response.data;
  },

  /**
   * Get ODS contributions for a group
   */
  async getGroupODS(groupId: string | number) {
    const response = await axiosInstance.get(`/groups/${groupId}/ods`);
    return response.data;
  },

  /**
   * Get current authenticated user
   */
  async getCurrentUser() {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },
};

export default api;
