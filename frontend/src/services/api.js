import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000', // trocar pelo IP da máquina se testar em outro dispositivo
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const mensagem = error.response?.data?.mensagem || 'Erro interno do servidor.';
        const status = error.response?.status;

        if (status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('usuario');
            window.location.href = '/'; // redireciona para login
        }

        return Promise.reject({ status, mensagem });
    }
);

export default api;