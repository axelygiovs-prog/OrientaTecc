/**
 * OrientaTec — Backend Principal (Node.js + Express + Socket.IO)
 * ══════════════════════════════════════════════════════════════
 * Actúa como puente entre el Frontend y el Motor de IA Python.
 * Emite métricas en tiempo real via Socket.IO.
 * PRIVACIDAD: No almacena datos de usuario en ninguna BD.
 */

require("dotenv").config();
const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const morgan = require("morgan");
const axios = require("axios");

const app = express();
const httpServer = createServer(app);

// ── Socket.IO Configuration ────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
});

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors());
app.use(morgan("combined"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3001;
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://backend-ia:8000";

// ── Métricas en tiempo real (solo en RAM) ──────────────────────────────────────
let runtimeMetrics = {
  totalSessions: 0,
  activeConnections: 0,
  queriesProcessed: 0,
  avgResponseTimeMs: 0,
  topCareers: {},
  serverUptime: Date.now(),
};

// ── REST Endpoints ─────────────────────────────────────────────────────────────

app.get("/", (req, res) => {
  res.json({
    service: "OrientaTec Node Backend",
    version: "1.0.0",
    status: "operational",
    uptime: `${Math.floor((Date.now() - runtimeMetrics.serverUptime) / 1000)}s`,
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "backend-node",
    activeConnections: runtimeMetrics.activeConnections,
    queriesProcessed: runtimeMetrics.queriesProcessed,
    timestamp: new Date().toISOString(),
  });
});

app.get("/metrics", (req, res) => {
  res.json({
    ...runtimeMetrics,
    uptime: `${Math.floor((Date.now() - runtimeMetrics.serverUptime) / 1000)}s`,
  });
});

/**
 * POST /chat
 * Recibe mensaje del frontend → llama al motor de IA → devuelve análisis
 * PRIVACIDAD: El payload se procesa en RAM y nunca se persiste
 */
app.post("/chat", async (req, res) => {
  const startTime = Date.now();
  const { message, session_id, skills = [], interests = [] } = req.body;

  if (!message || !session_id) {
    return res.status(400).json({
      error: "Se requieren 'message' y 'session_id'",
    });
  }

  try {
    // Llamada al Motor de IA (Python FastAPI)
    const aiResponse = await axios.post(`${AI_SERVICE_URL}/analyze`, {
      message,
      session_id,
      skills,
      interests,
    }, {
      timeout: 30000,
      headers: { "Content-Type": "application/json" },
    });

    const responseTime = Date.now() - startTime;

    // Actualizar métricas en RAM (nunca en BD)
    runtimeMetrics.queriesProcessed++;
    runtimeMetrics.avgResponseTimeMs = Math.round(
      (runtimeMetrics.avgResponseTimeMs * (runtimeMetrics.queriesProcessed - 1) + responseTime) /
      runtimeMetrics.queriesProcessed
    );

    const topCareer = aiResponse.data.top_careers?.[0]?.title;
    if (topCareer) {
      runtimeMetrics.topCareers[topCareer] = (runtimeMetrics.topCareers[topCareer] || 0) + 1;
    }

    // Emitir métrica actualizada a todos los clientes Socket.IO
    io.emit("metrics:update", {
      queriesProcessed: runtimeMetrics.queriesProcessed,
      avgResponseTimeMs: runtimeMetrics.avgResponseTimeMs,
      activeConnections: runtimeMetrics.activeConnections,
      topCareers: runtimeMetrics.topCareers,
    });

    return res.json({
      success: true,
      responseTimeMs: responseTime,
      data: aiResponse.data,
    });

  } catch (error) {
    console.error("[CHAT ERROR]", error.message);

    // Fallback response si el servicio IA no está disponible
    const fallback = generateFallbackResponse(message, session_id);
    return res.json({
      success: true,
      responseTimeMs: Date.now() - startTime,
      fallback: true,
      data: fallback,
    });
  }
});

/**
 * GET /careers & GET /scholarships
 * Proxy a la API Python para datos estáticos
 */
app.get("/careers", async (req, res) => {
  try {
    const { data } = await axios.get(`${AI_SERVICE_URL}/careers`);
    res.json(data);
  } catch {
    res.status(503).json({ error: "AI service unavailable" });
  }
});

app.get("/scholarships", async (req, res) => {
  try {
    const { data } = await axios.get(`${AI_SERVICE_URL}/scholarships`);
    res.json(data);
  } catch {
    res.status(503).json({ error: "AI service unavailable" });
  }
});

// ── Socket.IO Events ───────────────────────────────────────────────────────────
io.on("connection", (socket) => {
  runtimeMetrics.activeConnections++;
  runtimeMetrics.totalSessions++;

  console.log(`[SOCKET] Cliente conectado: ${socket.id} | Total: ${runtimeMetrics.activeConnections}`);

  // Enviar métricas actuales al conectarse
  socket.emit("metrics:initial", runtimeMetrics);

  socket.on("disconnect", () => {
    runtimeMetrics.activeConnections--;
    console.log(`[SOCKET] Cliente desconectado: ${socket.id}`);
  });

  // Evento de typing indicator
  socket.on("user:typing", (data) => {
    socket.broadcast.emit("user:typing", data);
  });
});

// ── Fallback Response (sin BD) ─────────────────────────────────────────────────
function generateFallbackResponse(message, sessionId) {
  return {
    session_id: sessionId,
    top_careers: [
      { title: "Ingeniería en Sistemas", score: 0.87, difficulty_level: 8.5, field: "Tecnología", salary_range: "$20,000 - $45,000 MXN/mes" },
      { title: "Diseño Gráfico", score: 0.72, difficulty_level: 6.0, field: "Creatividad", salary_range: "$15,000 - $28,000 MXN/mes" },
      { title: "Administración", score: 0.65, difficulty_level: 6.5, field: "Negocios", salary_range: "$18,000 - $35,000 MXN/mes" },
    ],
    overall_difficulty: 7.0,
    personality_traits: ["Curioso", "Analítico", "Proactivo"],
    recommended_scholarships: [
      { title: "Beca Benito Juárez", amount: 2400, currency: "MXN", url: "https://becasbenitojuarez.sep.gob.mx" },
    ],
    rag_context_used: ["[Modo Offline]"],
    analysis_timestamp: new Date().toISOString(),
    privacy_note: "Análisis realizado en memoria volátil. Ningún dato personal fue persistido.",
  };
}

// ── Broadcast de métricas periódico ───────────────────────────────────────────
setInterval(() => {
  io.emit("metrics:heartbeat", {
    activeConnections: runtimeMetrics.activeConnections,
    uptime: Math.floor((Date.now() - runtimeMetrics.serverUptime) / 1000),
    timestamp: new Date().toISOString(),
  });
}, 5000);

// ── Start Server ───────────────────────────────────────────────────────────────
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`\n╔══════════════════════════════════════════════╗`);
  console.log(`║   OrientaTec Node Backend                    ║`);
  console.log(`║   Listening on port ${PORT}                     ║`);
  console.log(`║   AI Service: ${AI_SERVICE_URL}    ║`);
  console.log(`╚══════════════════════════════════════════════╝\n`);
});

module.exports = { app, io };
