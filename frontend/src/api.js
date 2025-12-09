import axios from 'axios';

const API_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', response.data.access_token);
    return response.data;
};

export const register = async (email, password) => {
    const response = await api.post('/auth/register', { email, password });
    localStorage.setItem('token', response.data.access_token);
    return response.data;
};

export const classify = async (text, url) => {
    const response = await api.post('/classify', { text, url });
    return response.data;
};

export const getLabels = async () => {
    const response = await api.get('/labels');
    return response.data;
};

export const submitFeedback = async (classificationId, trueLabel) => {
    const response = await api.post('/feedback', {
        classification_id: classificationId,
        true_label: trueLabel,
    });
    return response.data;
};

export const retrain = async () => {
    const response = await api.post('/retrain');
    return response.data;
};

export default api;
