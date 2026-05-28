import { useState } from 'react';
import { matchVocacional } from '../api';

const EMPRESAS_POR_CARRERA = {
  ING_INFORMATICA: [
    { nombre: 'Alphabet de México', sector: 'Productivo' },
    { nombre: 'JCS Systems', sector: 'Productivo' },
    { nombre: 'Sistemas Evolución', sector: 'Servicios' },
    { nombre: 'GCORP', sector: 'Productivo' }
  ],
  ING_ELECTRONICA: [
    { nombre: 'AHMSA', sector: 'Productivo' },
    { nombre: 'Comisión Federal de Electricidad', sector: 'Productivo' },
    { nombre: 'Denso Air Systems de México', sector: 'Productivo' }
  ],
  ING_INDUSTRIAL: [
    { nombre: 'AHMSA', sector: 'Productivo' },
    { nombre: 'Trinity Industries de México', sector: 'Productivo' },
    { nombre: 'Arca Continental', sector: 'Productivo' }
  ],
  ING_MECANICA: [
    { nombre: 'AHMSA', sector: 'Productivo' },
    { nombre: 'IMSA', sector: 'Productivo' },
    { nombre: 'Montajes Frontera', sector: 'Productivo' }
  ],
  ING_ENERGIAS: [
    { nombre: 'Comisión Federal de Electricidad', sector: 'Productivo' },
    { nombre: 'OGS Energy Services', sector: 'Productivo' },
    { nombre: 'GIMSA Centro de Investigación', sector: 'Productivo' }
  ],
  ING_GESTION: [
    { nombre: 'Cámara Nacional de Comercio', sector: 'Productivo' },
    { nombre: 'Manpower', sector: 'Productivo' },
    { nombre: 'Grupo FOX', sector: 'Productivo' }
  ]
};

const COLORES_SECTOR = {
  'Productivo': { bg: 'var(--color-green-light)', text: 'var(--color-green-text)' },
  'Servicios': { bg: 'rgba(168, 85, 247, 0.15)', text: '#A855F7' },
  'Público': { bg: 'rgba(59, 130, 246, 0.15)', text: '#3B82F6' }
};

function TestVocacional() {
  const [paso, setPaso] = useState(1);
  const [form, setForm] = useState({
    nombre: '', bachillerato_origen: '', municipio: '',
    materias_favoritas: [], pasatiempos: [],
    habilidad_logica: 50, habilidad_diseno: 50,
    habilidad_liderazgo: 50, habilidad_manual: 50,
    entorno_laboral: '', prioridad_profesional: '',
    texto_libre: ''
  });
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando] = useState(false);

  const actualizar = (campo, valor) => setForm(f => ({ ...f, [campo]: valor }));

  const toggleLista = (campo, valor) => {
    setForm(f => ({
      ...f,
      [campo]: f[campo].includes(valor)
        ? f[campo].filter(x => x !== valor)
        : [...f[campo], valor]
    }));
  };

  const enviar = async () => {
    setCargando(true);
    try {
      const res = await matchVocacional(form);
      setResultado(res);
      setPaso(6);
    } catch {
      alert("Error al obtener resultados.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="test-container">
      <div className="test-card">
        {paso < 6 && (
          <div className="test-progress">
            {[1,2,3,4,5].map(p => (
              <div key={p} className={`progress-dot ${paso >= p ? 'active' : ''}`}></div>
            ))}
          </div>
        )}

        {/* Paso 1: Datos */}
        {paso === 1 && (
          <div className="fade-in">
            <h2 className="test-step-title">Conozcámonos un poco</h2>
            
            <div className="form-group">
              <label className="form-label">¿Cuál es tu nombre?</label>
              <input type="text" className="form-input" 
                value={form.nombre} onChange={e => actualizar('nombre', e.target.value)} 
                placeholder="Ej. María Pérez" />
            </div>
            
            <div className="form-group">
              <label className="form-label">Bachillerato de origen</label>
              <input type="text" className="form-input" 
                value={form.bachillerato_origen} onChange={e => actualizar('bachillerato_origen', e.target.value)}
                placeholder="Ej. CBTIS 36" />
            </div>

            <div className="test-buttons">
              <div></div>
              <button className="btn btn-primary" onClick={() => setPaso(2)}>Siguiente</button>
            </div>
          </div>
        )}

        {/* Paso 2: Intereses */}
        {paso === 2 && (
          <div className="fade-in">
            <h2 className="test-step-title">Tus Intereses</h2>
            
            <div className="form-group">
              <label className="form-label">Materias favoritas (elige varias)</label>
              <div className="checkbox-grid">
                {['Matemáticas', 'Física', 'Administración', 'Programación', 'Química', 'Dibujo'].map(m => (
                  <div 
                    key={m} 
                    className={`checkbox-label ${form.materias_favoritas.includes(m) ? 'selected' : ''}`}
                    onClick={() => toggleLista('materias_favoritas', m)}
                  >
                    {m}
                  </div>
                ))}
              </div>
            </div>

            <div className="test-buttons">
              <button className="btn btn-secondary" onClick={() => setPaso(1)}>Atrás</button>
              <button className="btn btn-primary" onClick={() => setPaso(3)}>Siguiente</button>
            </div>
          </div>
        )}

        {/* Paso 3: Autoevaluación */}
        {paso === 3 && (
          <div className="fade-in">
            <h2 className="test-step-title">Autoevaluación</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Del 0 al 100, ¿cómo calificas tus habilidades en...?</p>
            
            {[
              { id: 'habilidad_logica', label: 'Lógica matemática' },
              { id: 'habilidad_diseno', label: 'Creatividad / Diseño' },
              { id: 'habilidad_liderazgo', label: 'Liderazgo / Organización' },
              { id: 'habilidad_manual', label: 'Habilidad Manual / Armar cosas' }
            ].map(hab => (
              <div key={hab.id} className="form-group">
                <label className="form-label">{hab.label}</label>
                <div className="range-wrapper">
                  <input type="range" className="range-input" min="0" max="100" 
                    value={form[hab.id]} onChange={e => actualizar(hab.id, parseInt(e.target.value))} />
                  <span className="range-value">{form[hab.id]}%</span>
                </div>
              </div>
            ))}

            <div className="test-buttons">
              <button className="btn btn-secondary" onClick={() => setPaso(2)}>Atrás</button>
              <button className="btn btn-primary" onClick={() => setPaso(4)}>Siguiente</button>
            </div>
          </div>
        )}

        {/* Paso 4: Preferencias */}
        {paso === 4 && (
          <div className="fade-in">
            <h2 className="test-step-title">¿Cómo te visualizas?</h2>
            
            <div className="form-group">
              <label className="form-label">Entorno Laboral Ideal</label>
              <select className="form-select" value={form.entorno_laboral} onChange={e => actualizar('entorno_laboral', e.target.value)}>
                <option value="">Selecciona una opción</option>
                <option value="Oficina_computadora">Oficina, programando frente a computadora</option>
                <option value="Planta_maquinas">Planta industrial, entre máquinas</option>
                <option value="Gestión_reuniones">Dirigiendo equipos, en reuniones</option>
                <option value="Laboratorio_campo">Laboratorio o en campo</option>
              </select>
            </div>

            <div className="test-buttons">
              <button className="btn btn-secondary" onClick={() => setPaso(3)}>Atrás</button>
              <button className="btn btn-primary" onClick={() => setPaso(5)}>Siguiente</button>
            </div>
          </div>
        )}

        {/* Paso 5: Extra */}
        {paso === 5 && (
          <div className="fade-in">
            <h2 className="test-step-title">Último detalle</h2>
            
            <div className="form-group">
              <label className="form-label">Escribe libremente por qué quieres estudiar en el TecNM</label>
              <textarea 
                className="form-textarea" 
                rows="4"
                value={form.texto_libre} 
                onChange={e => actualizar('texto_libre', e.target.value)}
                placeholder="Opcional. Cuéntanos qué te apasiona..."
              ></textarea>
            </div>

            <div className="test-buttons">
              <button className="btn btn-secondary" onClick={() => setPaso(4)}>Atrás</button>
              <button className="btn btn-primary" onClick={enviar} disabled={cargando}>
                {cargando ? 'Analizando...' : 'Ver Resultados'}
              </button>
            </div>
          </div>
        )}

        {/* Resultados */}
        {paso === 6 && resultado && (
          <div className="fade-in text-center">
            <h2 className="test-step-title" style={{ color: 'var(--color-green-main)' }}>¡Análisis Completo!</h2>
            <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
              Basado en tu perfil, estas son tus mejores opciones:
            </p>

            <div style={{ marginBottom: '2rem', textAlign: 'left' }}>
              {resultado.carreras.map((c, i) => (
                <div key={i} style={{ 
                  padding: '1rem', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{c.carrera}</strong>
                  <span style={{ 
                    backgroundColor: 'var(--color-green-light)',
                    color: 'var(--color-green-text)',
                    padding: '0.25rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: '600'
                  }}>
                    {c.porcentaje}% de afinidad
                  </span>
                </div>
              ))}
            </div>
            
            <button className="btn btn-secondary" onClick={() => { setPaso(1); setForm({...form, texto_libre: ''}); }}>
              Volver a intentar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TestVocacional;
