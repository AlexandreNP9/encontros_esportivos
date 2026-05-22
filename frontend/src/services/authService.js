import api from './api';

export const login = async (email, senha) => {
    const response = await api.post('/auth/login', { email, senha });
    return response.data;
};

export const logout = async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
};