"""
OrientaTec — Motor de IA y NLP (FastAPI + LangChain + pgvector)
═══════════════════════════════════════════════════════════════
PRINCIPIO DE PRIVACIDAD POR DISEÑO:
- Los datos del usuario se reciben en request body (memoria RAM)
- NUNCA se escriben en la base de datos
- Se procesan en tiempo de ejecución y se descartan al responder
═══════════════════════════════════════════════════════════════
"""

import os
import json
import random
from typing import Optional, List, Dict, Any
from datetime import datetime

import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import psycopg2
from psycopg2.extras import RealDictCursor

# ── App Configuration ──────────────────────────────────────────────────────────
app = FastAPI(
    title="OrientaTec AI Engine",
    description="Motor de orientación vocacional inteligente con RAG simulado",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://orientatec_user:orientatec_secret@db:5432/orientatec")


# ── Modelos Pydantic (datos volátiles, solo en RAM) ────────────────────────────
class UserMessage(BaseModel):
    """
    PRIVACIDAD: Este objeto existe SOLO en RAM durante la request.
    Jamás se serializa a la BD.
    """
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: str = Field(..., description="ID de sesión efímero, no persistido")
    # Perfil socioeconómico - procesado en RAM, nunca guardado
    skills: Optional[List[str]] = Field(default=[], description="Habilidades (volátil)")
    interests: Optional[List[str]] = Field(default=[], description="Intereses (volátil)")


class CareerMatch(BaseModel):
    title: str
    score: float
    description: str
    difficulty_level: float
    field: str
    salary_range: str


class VocationalProfile(BaseModel):
    session_id: str
    top_careers: List[CareerMatch]
    overall_difficulty: float
    personality_traits: List[str]
    recommended_scholarships: List[Dict[str, Any]]
    rag_context_used: List[str]
    analysis_timestamp: str
    privacy_note: str


# ── Utilidades de NLP Simulado ─────────────────────────────────────────────────
SKILL_CAREER_MAP = {
    "programación": ["Ingeniería en Sistemas Computacionales"],
    "lógica": ["Ingeniería en Sistemas Computacionales", "Ingeniería Civil"],
    "matemáticas": ["Ingeniería en Sistemas Computacionales", "Ingeniería Civil"],
    "arte": ["Diseño Gráfico y Comunicación Visual"],
    "creatividad": ["Diseño Gráfico y Comunicación Visual"],
    "diseño": ["Diseño Gráfico y Comunicación Visual"],
    "biología": ["Medicina General"],
    "química": ["Medicina General"],
    "empatía": ["Psicología", "Medicina General"],
    "ayuda": ["Psicología"],
    "liderazgo": ["Administración de Empresas"],
    "negocios": ["Administración de Empresas"],
    "comunicación": ["Administración de Empresas", "Psicología"],
    "construcción": ["Ingeniería Civil"],
    "física": ["Ingeniería Civil"],
}

PERSONALITY_TRAITS = {
    "Ingeniería en Sistemas Computacionales": ["Analítico", "Lógico", "Metódico", "Innovador"],
    "Diseño Gráfico y Comunicación Visual": ["Creativo", "Visual", "Expresivo", "Detallista"],
    "Medicina General": ["Empático", "Dedicado", "Científico", "Resiliente"],
    "Administración de Empresas": ["Líder", "Estratégico", "Comunicativo", "Orientado a resultados"],
    "Psicología": ["Empático", "Observador", "Reflexivo", "Analítico"],
    "Ingeniería Civil": ["Estructurado", "Preciso", "Ingenioso", "Orientado a proyectos"],
}


def get_db_connection():
    """Conexión a PostgreSQL para consultar knowledge_base (datos estáticos)."""
    try:
        return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"DB Connection error: {str(e)}")


def simulate_rag_retrieval(user_message: str, skills: List[str]) -> List[Dict]:
    """
    Simula búsqueda RAG en knowledge_base.
    En producción: generaría embedding del mensaje y haría
    búsqueda vectorial con pgvector similarity search.
    """
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT title, description, tags, metadata, category
                FROM knowledge_base
                WHERE category = 'carrera'
                ORDER BY RANDOM()
                LIMIT 6
            """)
            careers = cur.fetchall()

            cur.execute("""
                SELECT title, description, metadata
                FROM knowledge_base
                WHERE category = 'beca'
                ORDER BY RANDOM()
                LIMIT 3
            """)
            scholarships = cur.fetchall()

        return list(careers), list(scholarships)
    finally:
        conn.close()


def compute_career_scores(user_message: str, skills: List[str], careers: List[Dict]) -> List[CareerMatch]:
    """
    Algoritmo de scoring vocacional (NLP simulado).
    Combina keyword matching + TF-IDF simplificado + random noise.
    """
    message_lower = user_message.lower()
    all_skills = skills + [w for w in message_lower.split() if len(w) > 4]

    matches = []
    for career in careers:
        base_score = 0.3
        career_tags = career.get("tags", []) or []

        # Keyword overlap scoring
        for skill in all_skills:
            for tag in career_tags:
                if skill.lower() in tag.lower() or tag.lower() in skill.lower():
                    base_score += 0.15

        # SKILL_CAREER_MAP boost
        for skill, career_list in SKILL_CAREER_MAP.items():
            if skill in message_lower or skill in [s.lower() for s in skills]:
                if career["title"] in career_list:
                    base_score += 0.2

        # Normalización + noise realista
        final_score = min(0.99, base_score + random.uniform(-0.05, 0.05))

        metadata = career.get("metadata") or {}
        if isinstance(metadata, str):
            metadata = json.loads(metadata)

        difficulty = metadata.get("nivel_dificultad", random.uniform(5.0, 9.5))
        salary = metadata.get("promedio_salario_mx", 18000)
        field = metadata.get("campo_laboral", "Múltiples sectores")

        matches.append(CareerMatch(
            title=career["title"],
            score=round(final_score, 3),
            description=career.get("description", ""),
            difficulty_level=difficulty,
            field=field,
            salary_range=f"${salary:,} - ${int(salary * 1.8):,} MXN/mes",
        ))

    return sorted(matches, key=lambda x: x.score, reverse=True)


# ── Endpoints ──────────────────────────────────────────────────────────────────

@app.get("/", tags=["Root"])
async def root():
    return {
        "service": "OrientaTec AI Engine",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
        "privacy": "All user data processed in-memory only. Nothing persisted.",
    }


@app.get("/health", tags=["Health"])
async def health():
    """Health check con verificación de BD."""
    db_status = "unknown"
    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) as total FROM knowledge_base")
            result = cur.fetchone()
            db_status = f"connected ({result['total']} knowledge entries)"
        conn.close()
    except Exception as e:
        db_status = f"error: {str(e)}"

    return {
        "status": "healthy",
        "service": "backend-ia",
        "database": db_status,
        "timestamp": datetime.utcnow().isoformat(),
    }


@app.post("/analyze", response_model=VocationalProfile, tags=["AI"])
async def analyze_vocational_profile(user_data: UserMessage):
    """
    ═══════════════════════════════════════════════════════
    ENDPOINT PRINCIPAL - Análisis vocacional con RAG
    ═══════════════════════════════════════════════════════
    PRIVACY BY DESIGN:
    - user_data existe solo en memoria RAM durante esta request
    - No se persiste NADA relacionado al usuario en la BD
    - Solo se CONSULTAN datos estáticos de knowledge_base
    ═══════════════════════════════════════════════════════
    """
    # 1. Recuperar contexto estático de la BD (RAG Retrieval)
    careers_raw, scholarships_raw = simulate_rag_retrieval(
        user_data.message, user_data.skills
    )

    # 2. Score vocacional en RAM (Augment + Generate)
    career_matches = compute_career_scores(
        user_data.message, user_data.skills, careers_raw
    )

    # 3. Calcular dificultad general ponderada
    top3 = career_matches[:3]
    overall_difficulty = round(
        sum(c.difficulty_level * c.score for c in top3) /
        sum(c.score for c in top3) if top3 else 7.0,
        2
    )

    # 4. Rasgos de personalidad del top career
    top_title = career_matches[0].title if career_matches else ""
    traits = PERSONALITY_TRAITS.get(top_title, ["Curioso", "Adaptable", "Proactivo"])

    # 5. Becas recomendadas (datos estáticos de BD)
    scholarships = []
    for s in scholarships_raw:
        meta = s.get("metadata") or {}
        if isinstance(meta, str):
            meta = json.loads(meta)
        scholarships.append({
            "title": s["title"],
            "description": s.get("description", ""),
            "amount": meta.get("monto"),
            "currency": meta.get("moneda", "MXN"),
            "url": meta.get("url", "#"),
        })

    # 6. Contexto RAG usado (para trazabilidad)
    rag_context = [f"[BD] {c['title']}" for c in careers_raw[:3]]

    return VocationalProfile(
        session_id=user_data.session_id,
        top_careers=career_matches[:5],
        overall_difficulty=overall_difficulty,
        personality_traits=traits,
        recommended_scholarships=scholarships,
        rag_context_used=rag_context,
        analysis_timestamp=datetime.utcnow().isoformat(),
        privacy_note="Análisis realizado en memoria volátil. Ningún dato personal fue persistido.",
    )


@app.get("/careers", tags=["Knowledge Base"])
async def list_careers():
    """Lista carreras disponibles en la knowledge_base (datos públicos estáticos)."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, title, description, tags, metadata
                FROM knowledge_base
                WHERE category = 'carrera'
                ORDER BY title
            """)
            return {"careers": cur.fetchall(), "total": cur.rowcount}
    finally:
        conn.close()


@app.get("/scholarships", tags=["Knowledge Base"])
async def list_scholarships():
    """Lista becas disponibles en la knowledge_base."""
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, title, description, metadata
                FROM knowledge_base
                WHERE category = 'beca'
                ORDER BY title
            """)
            return {"scholarships": cur.fetchall()}
    finally:
        conn.close()
