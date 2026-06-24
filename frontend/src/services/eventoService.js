import api from './api';

export const criarEvento = async (dados) => {
    const response = await api.post('/eventos', dados);
    return response.data;
};

export const buscarEventos = async (filtros = {}) => {
    const response = await api.get('/eventos', { params: filtros });
    return response.data;
};

export const buscarEventoPorId = async (id) => {
    const response = await api.get(`/eventos/${id}`);
    return response.data;
};

export const atualizarEvento = async (id, dados) => {
    const response = await api.patch(`/eventos/${id}`, dados);
    return response.data;
};

export const deletarEvento = async (id) => {
    await api.delete(`/eventos/${id}`);
};

export const inscreverParticipante = async (eventoId) => {
    const response = await api.post(`/eventos/${eventoId}/participantes`);
    return response.data;
};

export const verificarInscricao = async (eventoId) => {
    const response = await api.get(`/eventos/${eventoId}/participantes/me`);
    return response.data.inscrito;
};

export const cancelarInscricao = async (eventoId) => {
    await api.delete(`/eventos/${eventoId}/participantes`);
};

export const buscarParticipantes = async (eventoId) => {
    const response = await api.get(`/eventos/${eventoId}/participantes`);
    return response.data;
};

export const buscarEventosCriados = async () => {
    const response = await api.get('/eventos/criados');
    return response.data;
};

export const buscarEventosParticipando = async () => {
    const response = await api.get('/eventos/participando');
    return response.data;
};

export const registrarPlacar = async (eventoId, placar_time_a, placar_time_b) => {
    const response = await api.patch(`/eventos/${eventoId}/placar`, { placar_time_a, placar_time_b });
    return response.data;
};