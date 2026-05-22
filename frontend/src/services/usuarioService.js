import api from './api';

export const criarUsuario = async (dados) => {
    const response = await api.post('/usuarios', dados);
    return response.data;
};

export const buscarUsuarios = async (filtros = {}) => {
    const response = await api.get('/usuarios', { params: filtros });
    return response.data;
};

export const buscarUsuarioPorId = async (id) => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
};

export const atualizarUsuario = async (id, dados) => {
    const response = await api.patch(`/usuarios/${id}`, dados);
    return response.data;
};

export const deletarUsuario = async (id) => {
    await api.delete(`/usuarios/${id}`);
};