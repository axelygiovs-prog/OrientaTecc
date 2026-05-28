import { useState, useRef, useEffect } from 'react';
import { enviarMensaje } from '../api';

function Chat() {
  const [mensajes, setMensajes] = useState([
    { role: 'assistant', content: '¡Hola! Soy OrientaTec 👋 Cuéntame, ¿qué materias te gustan más o qué actividades disfrutas?' }
  ]);
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);
  const sesion_id = useRef(`sesion_${Date.now()}`);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const enviar = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || cargando) return;

    const nuevoMensaje = { role: 'user', content: input };
    const historialActual = [...mensajes, nuevoMensaje];
    setMensajes(historialActual);
    setInput('');
    setCargando(true);

    try {
      const historial = mensajes.map(m => ({ role: m.role, content: m.content }));
      const res = await enviarMensaje(input, historial, sesion_id.current);
      setMensajes([...historialActual, { role: 'assistant', content: res.respuesta }]);
    } catch {
      setMensajes([...historialActual, { role: 'assistant', content: 'Hubo un error de conexión, intenta de nuevo por favor.' }]);
    } finally {
      setCargando(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2 style={{ color: 'var(--text-primary)', fontWeight: 600 }}>Asistente Vocacional</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Escribe de forma natural, estoy aquí para orientarte.</p>
      </div>

      <div className="chat-messages">
        {mensajes.map((msg, index) => (
          <div key={index} className={`message-wrapper ${msg.role}`}>
            <div className="message-bubble">
              {msg.content}
            </div>
          </div>
        ))}
        {cargando && (
          <div className="message-wrapper assistant">
            <div className="message-bubble" style={{ opacity: 0.7, fontStyle: 'italic' }}>
              Pensando...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input-wrapper" onSubmit={enviar}>
        <input
          type="text"
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Escribe tu mensaje aquí..."
          disabled={cargando}
        />
        <button 
          type="submit" 
          className="chat-send-btn"
          disabled={!input.trim() || cargando}
          aria-label="Enviar mensaje"
        >
          ➤
        </button>
      </form>
    </div>
  );
}

export default Chat;
