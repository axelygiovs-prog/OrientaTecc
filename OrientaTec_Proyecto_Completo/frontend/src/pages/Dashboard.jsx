import { useState, useEffect } from 'react';
import { getEstadisticas } from '../api';

function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    setCargando(true);
    try {
      const res = await getEstadisticas();
      setDatos(res);
      setCargando(false);
    } catch {
      console.error('Error al cargar estadísticas');
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
    // Actualización cada 30 segundos
    const intervalo = setInterval(cargar, 30000);
    return () => clearInterval(intervalo);
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Panel de Métricas</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Visualización en tiempo real de aspirantes.</p>
        </div>
        <button className="btn btn-primary" onClick={cargar}>
          ↻ Actualizar
        </button>
      </div>

      {cargando ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          Cargando datos del servidor...
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-label">Total de Interacciones (Chats)</span>
              <span className="stat-value highlight">{datos?.total_chats || 0}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Carrera más solicitada</span>
              <span className="stat-value" style={{ fontSize: '1.5rem', marginTop: 'auto' }}>
                {datos?.carreras?.[0]?.carrera || 'N/A'}
              </span>
            </div>
          </div>

          <div className="stat-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="chart-card">
              <h3 className="chart-title">Interés por Carrera</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {datos?.carreras?.map((item, index) => {
                  const max = Math.max(...datos.carreras.map(d => d.conteo));
                  const percent = (item.conteo / max) * 100;
                  return (
                    <div key={index} className="bar-wrapper">
                      <div className="bar-label">
                        <span>{item.carrera}</span>
                        <span style={{ fontWeight: 600 }}>{item.conteo} aspirantes</span>
                      </div>
                      <div className="bar-bg">
                        <div className="bar-fill" style={{ width: `${percent}%` }}></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
