import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const SPANISH_LETTERS = [
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
  "N", "Ñ", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"
];

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Endpoint to generate a custom Rosco using Gemini 3.7 Flash
app.post("/api/rosco/generate", async (req, res) => {
  try {
    const { topic, difficulty = "medio", customInstructions = "" } = req.body;

    const prompt = `Actúa como el guionista del mítico programa de televisión "Pasapalabra".
Genera un Rosco completo con todo el abecedario español completo de 27 letras sobre el tema: "${topic || 'Cultura General Española y Universal'}".
Nivel de dificultad: ${difficulty}.
${customInstructions ? `Instrucciones adicionales: ${customInstructions}` : ''}

El Rosco debe tener EXACTAMENTE una pregunta para cada una de estas 27 letras en este orden estricto:
${SPANISH_LETTERS.join(", ")}

Reglas cruciales de Pasapalabra:
1. Para cada letra, indica si la respuesta "starts_with" ("Empieza por...") o "contains" ("Contiene la...").
   - Las letras difíciles como K, W, Ñ, X, Y normalmente pueden usar "starts_with" o "contains" ("Contiene la letra...").
2. Cada definición debe ser clara, precisa, atractiva y con estilo televisivo clásico de Pasapalabra.
3. La respuesta ("answer") debe ser una sola palabra o término compuesto muy conocido, en español, sin faltas ortográficas.
4. Proporciona también una lista de sinónimos válidos ("synonyms") si aplican, y una breve explicación curiosa o contexto ("explanation").

Genera una respuesta JSON con la lista de 27 elementos (uno por cada letra del abecedario completo).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "Eres un experto creador de roscos y preguntas para concursos televisivos de alta calidad como Pasapalabra.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Título del rosco" },
            description: { type: Type.STRING, description: "Descripción breve del tema" },
            category: { type: Type.STRING, description: "Categoría general" },
            difficulty: { type: Type.STRING, description: "Dificultad (facil, medio, dificil)" },
            letters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  letter: { type: Type.STRING, description: "Letra del abecedario (A-Z, Ñ)" },
                  type: { type: Type.STRING, description: "starts_with o contains" },
                  question: { type: Type.STRING, description: "Definición o pista estilo Pasapalabra" },
                  answer: { type: Type.STRING, description: "Palabra correcta de respuesta" },
                  synonyms: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Sinónimos o variantes aceptadas"
                  },
                  explanation: { type: Type.STRING, description: "Dato curioso o explicación adicional" }
                },
                required: ["letter", "type", "question", "answer"]
              }
            }
          },
          required: ["title", "description", "category", "letters"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error generating rosco:", error);
    res.status(500).json({ error: error.message || "Error al generar el rosco con IA" });
  }
});

// Endpoint to validate answer intelligently with Gemini if borderline
app.post("/api/rosco/validate", async (req, res) => {
  try {
    const { question, correctAnswer, userAnswer, letter, type } = req.body;

    const prompt = `En el concurso Pasapalabra:
Letra: ${letter} (${type === 'starts_with' ? 'Empieza por' : 'Contiene'})
Definición: "${question}"
Respuesta canónica esperada: "${correctAnswer}"
Respuesta dada por el concursante: "${userAnswer}"

Determina si la respuesta del concursante debe considerarse CORRECTA o INCORRECTA según las reglas lingüísticas del español (permitiendo leves variaciones de género/número si la definición lo admite, o sinónimos directos exactos).
Devuelve un JSON con:
- isCorrect: booleano
- feedback: explicación en 1 frase`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCorrect: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING }
          },
          required: ["isCorrect", "feedback"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error validating answer:", error);
    res.status(500).json({ error: error.message || "Error al validar la respuesta" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
