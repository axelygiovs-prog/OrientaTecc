import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
});

// ─── CHAT ────────────────────────────────────────────────────────────────────
export const enviarMensaje = async (mensaje, historial, sesion_id) => {
    try {
        const response = await api.post('/chat/mensaje', {
            mensaje,
            historial,
            sesion_id
        });
        return response.data;
    } catch (error) {
        console.error("Error al enviar mensaje:", error);
        throw error;
    }
};

// ─── TEST VOCACIONAL ─────────────────────────────────────────────────────────
export const matchVocacional = async (respuestas) => {
    try {
        const response = await api.post('/vocacional/match', respuestas);
        return response.data;
    } catch (error) {
        console.error("Error al obtener match vocacional:", error);
        throw error;
    }
};

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
export const getEstadisticas = async () => {
    try {
        const response = await api.get('/dashboard/estadisticas');
        return response.data;
    } catch (error) {
        console.error("Error al obtener estadísticas:", error);
        throw error;
    }
};

export default api;
