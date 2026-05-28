import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="home-container">
      <div style={{ marginBottom: '3rem' }}>
        <h1 className="home-title">
          Descubre tu <span>Futuro</span> Profesional
        </h1>
        <p className="home-subtitle">
          OrientaTec te ayuda a encontrar la carrera ideal en el TecNM mediante inteligencia artificial. Selecciona cómo prefieres empezar:
        </p>
      </div>

      <div className="home-grid">
        <Link to="/chat" className="card-link">
          <div className="card-icon">💬</div>
          <h2 className="card-title">Asistente Chatbot</h2>
          <p className="card-text">
            Habla naturalmente con nuestro asistente. Cuéntale qué te gusta hacer y te guiará hacia tu mejor opción.
          </p>
        </Link>

        <Link to="/test" className="card-link">
          <div className="card-icon">📋</div>
          <h2 className="card-title">Test Vocacional</h2>
          <p className="card-text">
            Responde un breve cuestionario interactivo sobre tus habilidades e intereses para obtener un perfil detallado.
          </p>
        </Link>
      </div>
    </div>
  );
}

export default Home;
