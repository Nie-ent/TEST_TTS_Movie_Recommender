import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;

// Auth API
export const authApi = {
    register: (data: { email: string; password: string; name: string }) =>
        api.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),
};

// Users API
export const usersApi = {
    getMe: () => api.get('/users/me'),
    getAll: () => api.get('/users'),
};

// Movies API
export const moviesApi = {
    getAll: () => api.get('/movies'),
    getById: (id: number) => api.get(`/movies/${id}`),
    create: (data: { title: string; genre?: string; year?: number }) =>
        api.post('/movies', data),
    delete: (id: number) => api.delete(`/movies/${id}`),
};

// Ratings API
export const ratingsApi = {
    getAll: () => api.get('/ratings'),
    getMy: () => api.get('/ratings/my'),
    getByUser: (userId: number) => api.get(`/ratings/user/${userId}`),
    create: (data: { movieId: number; score: number }) =>
        api.post('/ratings', data),
    delete: (movieId: number) => api.delete(`/ratings/${movieId}`),
};

// Recommendations API
export const recommendApi = {
    getSimilarity: () => api.get('/recommend/similarity'),
    getPredictions: () => api.get('/recommend/predictions'),
    getPredictionsForUser: (userId: number) =>
        api.get(`/recommend/predictions/${userId}`),
    getRecommendations: (userId: number, topN?: number) =>
        api.get(`/recommend/${userId}`, { params: { topN } }),
    getMyRecommendations: (topN?: number) =>
        api.get('/recommend/my/recommendations', { params: { topN } }),
};
