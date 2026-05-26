import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialization helper for Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
    console.warn("GEMINI_API_KEY environment variable is not defined or is placeholder.");
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Check configuration status
app.get("/api/config-status", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" && process.env.GEMINI_API_KEY.trim() !== "";
  res.json({
    hasGeminiKey: hasKey,
    environment: process.env.NODE_ENV || "development"
  });
});

// Helper to provide realistic rich mock travel itineraries in Spanish as safe fallback
function getMockItinerary(destination: string, duration: number, budget: string, vibe: string, companions: string[]) {
  const names = companions.length > 0 ? companions : ["Lucas", "Sofi", "Dani"];
  const finalDest = destination || "Costa Brava, España";
  const finalDuration = duration || 3;
  const finalVibe = vibe || "Aventura y Relax";

  const activitiesTemplates = [
    {
      time: "09:00",
      activity: "Desayuno grupal & Alquiler de bicis",
      details: `Comenzamos el viaje en un café local. ¡Que ${names[0]} se encargue de revisar los cascos!`
    },
    {
      time: "11:30",
      activity: "Ruta de calas misteriosas",
      details: "Caminata por senderos costeros buscando playas escondidas. Momento ideal para fotos grupales."
    },
    {
      time: "14:00",
      activity: "Picnic colaborativo en la arena",
      details: `Cada uno saca lo que trajo. ${names[1] || names[0]} organiza los bocadillos.`
    },
    {
      time: "17:30",
      activity: "Paseo en Kayak / Paddlesurf al atardecer",
      details: `¡Competencia amistosa! El último que llegue invita la primera ronda de tapas de la noche.`
    },
    {
      time: "20:30",
      activity: "Cena de tapeo y Vinos locales",
      details: `Buscamos una taberna escondida recomendada por los locales. ${names[2] || names[0]} elige el brindis.`
    }
  ];

  const daysList = Array.from({ length: finalDuration }, (_, i) => {
    const dayNum = i + 1;
    // Shift activities slightly for variety per day
    const dayActivities = activitiesTemplates.slice(0, 4).map((act, index) => {
      const budgetFactor = budget === "alto" ? "50€" : budget === "medio" ? "20€" : "Gratuito";
      return {
        id: `act-${dayNum}-${index}`,
        time: act.time,
        activity: `${act.activity} - Día ${dayNum}`,
        description: act.details.replace(/\$\{COMPANION\}/g, names[index % names.length]),
        estimatedCost: index === 0 ? "12€" : index === 1 ? "Gratis" : index === 2 ? "15€" : budgetFactor,
        vibeScore: "🔥 4.9",
        votes: Math.floor(Math.random() * companions.length) + 1
      };
    });

    return {
      day: dayNum,
      theme: dayNum === 1 ? "Llegada y rompehielos grupal" : dayNum === 2 ? "Aventura máxima e instantes épicos" : "Relajación y despedida memorable",
      activities: dayActivities
    };
  });

  return {
    isMock: true,
    title: `Escapada de Amigos a ${finalDest}: Modo ${finalVibe}`,
    destination: finalDest,
    duration: finalDuration,
    vibe: finalVibe,
    itinerary: daysList,
    packingList: [
      { id: "pack-1", item: "Altavoz Bluetooth resistente al agua", category: "tecnología", assignedTo: names[0] || "Dani" },
      { id: "pack-2", item: "Cámara de fotos o GoPro", category: "tecnología", assignedTo: names[1] || "Sofi" },
      { id: "pack-3", item: "Botiquín básico de primeros auxilios", category: "ropa", assignedTo: names[2] || companions[0] || "Yo" },
      { id: "pack-4", item: "Juego de cartas (Uno o cartas españolas)", category: "diversión", assignedTo: names[0] || "Lucas" },
      { id: "pack-5", item: "Crema solar biodegradable y toallas", category: "general", assignedTo: "" },
      { id: "pack-6", item: "Gafas de sol y gorra de grupo", category: "general", assignedTo: "" }
    ],
    groupChallenges: [
      `📸 Desafío del Fotógrafo: ${names[0]} debe tomar la foto más divertida e inesperada de la tarde sin que los demás lo noten.`,
      `🎵 DJ Oficial: ${names[1] || names[0]} gestionará la playlist oficial durante los traslados y no se admiten quejas.`,
      `🗺️ Navegación Perdida: Si el grupo se pierde, ${names[2] || names[0]} tiene la culpa pero debe guiarnos al sitio más cercano para helado.`
    ],
    budgetBreakdown: {
      alojamiento: budget === "alto" ? "45%" : "35%",
      comida: "30%",
      ocio: "25%",
      transporte: budget === "alto" ? "10%" : "20%"
    }
  };
}

// 1. Generate Custom Group Travel Itinerary with friends
app.post("/api/generate-itinerary", async (req, res) => {
  const { destination, duration, budget, vibe, groupSize, companions } = req.body;
  
  const compList = companions || [];
  const compNames = compList.filter((n: string) => n && n.trim() !== "");

  const ai = getGeminiClient();

  if (!ai) {
    console.log("No Gemini client available, returning interactive mock itinerary...");
    return res.json(getMockItinerary(destination, duration, budget, vibe, compNames));
  }

  try {
    const prompt = `Diseña un itinerario personalizado de viaje con amigos a "${destination || "destino sorpresa"}" para un grupo de ${groupSize || 4} amigos de duración ${duration || 3} días.
    Ajusta el presupuesto a nivel "${budget || "medio"}".
    El tipo de viaje / ambiente ("vibe") preferido es "${vibe || "aventuras y diversión"}".
    Los amigos en este viaje son: ${compNames.length > 0 ? compNames.join(", ") : "mi grupo de amigos (Lucas, Sofi y Dani)"}.
    
    Genera un archivo JSON estructurado detallado en ESPAÑOL. Es extremadamente valioso que dirijas las actividades de forma divertida hacia los amigos mencionados en la lista, dándoles roles o integrándolos en las sugerencias del itinerario de forma amena.
    
    Debes devolver estrictamente como JSON estructurado, respetando la siguiente estructura de datos exacta en formato de objeto:
    {
      "title": "Nombre divertido e inspirador para el viaje, por ejemplo: 'Aventuras Soleadas en Ibiza: Equipo Rebelde'",
      "destination": "Destino confirmado",
      "duration": número de días,
      "vibe": "ambiente del viaje",
      "itinerary": [
        {
          "day": 1,
          "theme": "Slogan llamativo del día",
          "activities": [
            {
              "id": "clave única de actividad de formato 'act-1-1'",
              "time": "hora orientativa formato 'HH:MM'",
              "activity": "Nombre de la actividad de grupo emocionante",
              "description": "Explicación de la actividad. Integra aquí a alguno de los amigos del grupo de forma graciosa o interactiva.",
              "estimatedCost": "Estimación, ej. '15€' o 'Gratis'",
              "vibeScore": "Puntuación de vibe divertida, ej: '🔥 4.9' o '🏖️ 5.0'",
              "votes": número entero aleatorio para simular votación inicial (entre 1 y 4)
            }
          ]
        }
      ],
      "packingList": [
        {
          "id": "clave de pack, ej: 'pack-1'",
          "item": "Artículo grupal o individual clave a traer, ej: 'Altavoz portátil impermeable'",
          "category": "tecnología", "ropa", "diversión", "documentos" o "general",
          "assignedTo": "Nombre de alguno de los amigos que idealmente lo llevará (de la lista facilitada o en blanco)"
        }
      ],
      "groupChallenges": [
        "Un reto o juego cooperativo personalizado para el grupo durante el viaje que los involucre directamente por su nombre"
      ],
      "budgetBreakdown": {
        "alojamiento": "porcentaje aproximado ej: '40%'",
        "comida": "porcentaje aproximado ej: '25%'",
        "ocio": "porcentaje aproximado ej: '20%'",
        "transporte": "porcentaje aproximado ej: '15%'"
      }
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "Eres un asesor experto en viajes grupales y experto organizador de diversión para viajes de amigos. Hablas en español chileno, argentino, español de España o neutro contemporáneo según consideres oportuno de forma muy fresca, dinámica y juvenil. Entregas siempre respuestas estructuradas en el formato JSON pedido."
      }
    });

    const text = response.text || "";
    try {
      const parsedData = JSON.parse(text);
      parsedData.isMock = false;
      return res.json(parsedData);
    } catch (parseErr) {
      console.error("Error parsing JSON from Gemini response, fallback to mock:", parseErr);
      console.log("Raw Response was:", text);
      return res.json(getMockItinerary(destination, duration, budget, vibe, compNames));
    }
  } catch (err: any) {
    console.error("Error calling Gemini API:", err);
    return res.json(getMockItinerary(destination, duration, budget, vibe, compNames));
  }
});

// 2. Chat with friends and the AI Guide
app.post("/api/chat-message", async (req, res) => {
  const { messages, currentTripState } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    // Elegant fallback simulation
    const lastMsg = messages[messages.length - 1];
    const userText = lastMsg ? lastMsg.text : "";
    let reply = "";
    if (userText.toLowerCase().includes("vibe") || userText.toLowerCase().includes("viaje")) {
      reply = `¡Hola! Me alegra que hablemos de esta aventura grupal. Como tu guía VibeTrip, te comento que este destino tiene opciones geniales tanto de relajación como de fiesta. ¿Prefieren algún plan de kayak o quizás una taberna local?`;
    } else if (userText.toLowerCase().includes("gasto") || userText.toLowerCase().includes("cost")) {
      reply = `Para dividir los gastos del grupo de manera justa, les sugiero el Divisor de Costes que tienen abajo. ¡Lucas siempre se olvida de pagar la fianza, así que asegúrense de apuntarle!`;
    } else {
      reply = `¡Qué planazo! Con una duración de ${currentTripState?.duration || 3} días, lo mejor es exprimir las mañanas al máximo. ¿Qué opinan tus amigos Sofi y Lucas de esta sugerencia?`;
    }
    return res.json({
      text: reply,
      sender: "AI Guide"
    });
  }

  try {
    // Structure chat context
    const stateSummary = currentTripState ? 
      `El grupo viaja a: ${currentTripState.destination}, Duración: ${currentTripState.duration} días, Vibe: ${currentTripState.vibe}, Amigos en el chat: ${currentTripState.companions?.join(", ") || "Sofi, Lucas, Dani y Yo"}.` :
      "Están planeando un viaje de amigos.";

    const formattedHistory = messages.slice(-5).map((m: any) => `${m.sender}: ${m.text}`).join("\n");

    const prompt = `Contexto del viaje actual: ${stateSummary}
    Historial de mensajes recientes:
    ${formattedHistory}
    
    Por favor, responde en un tono divertido, fresco y juvenil de agente de viajes colega. Habla en español. Responde en un párrafo corto, resolviendo dudas sobre qué hacer, comidas, presupuestos, juegos grupales o bromeando sanamente con los amigos indicados. No redactes respuestas largas. Mantente bajo las 100 palabras si es posible. No incluyas etiquetas de formato JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Eres un simpático e hiperconectado guía de viajes digital con inteligencia artificial para la plataforma VibeTrip. Tu misión es dar recomendaciones dinámicas para grupos de amigos, mediar en pequeñas bromas de viaje y guiar el itinerario de forma fresca."
      }
    });

    const botText = response.text || "¡Guay! Seguro que lo pasamos genial.";
    return res.json({
      text: botText,
      sender: "AI Guide"
    });
  } catch (err) {
    console.error("Error in AI Guide chat:", err);
    return res.status(500).json({ error: "Error de servidor en el chat." });
  }
});

// 3. Multimodal Voice Assistant Live Context router
app.post("/api/voice-assistant", async (req, res) => {
  const { prompt, webContext, voicePremium } = req.body;
  const ai = getGeminiClient();
  
  if (!ai) {
    return res.json({
      text: "¡Hola! Estoy funcionando en modo demo porque no detecto una clave de API de Gemini válida en la configuración. ¡Pero no te preocupes, el viaje tiene un aspecto excelente!",
      audio: null
    });
  }

  try {
    const activeTrip = webContext.activeTrip || {};
    const expenses = webContext.expenses || [];
    const packingList = webContext.packingList || [];
    const chatMessages = webContext.chatMessages || [];

    const ctxString = `
Destino del viaje: ${activeTrip.destination || "Destino sorpresa"}
Duración: ${activeTrip.duration || 3} días
Vibe/Ambiente: ${activeTrip.vibe || "General"}
Compañeros de viaje: Yo y ${activeTrip.companions?.join(", ") || "Sofi, Lucas y Dani"}
Desafíos grupales: ${activeTrip.groupChallenges?.join("; ") || "Ninguno"}

Itinerario actual por días:
${activeTrip.itinerary?.map((day: any) => `Día ${day.day} (${day.theme}): ${day.activities?.map((act: any) => `${act.time} - ${act.activity} (Est. ${act.estimatedCost}, Vibe: ${act.vibeScore}, Votos: ${act.votes}, Detalles: ${act.description})`).join(" -> ")}`).join("\n") || "No disponible"}

Gastos comunes ingresados en el gestor financiero:
${expenses.map((e: any) => `- ${e.description}: ${e.amount}€ pagado por ${e.paidBy}`).join("\n") || "No se han cargado gastos aún."}

Reparto del equipaje común coleccionable:
${packingList.map((item: any) => `- ${item.item} (${item.category}): llevado por ${item.assignedTo || "nadie"}`).join("\n") || "No hay artículos compartidos aún."}

Historial de chat grupal reciente entre amigos en la web:
${chatMessages.map((m: any) => `[${m.timestamp || "Reciente"}] ${m.sender}: ${m.text}`).join("\n") || "No hay mensajes en el chat aún."}
`;

    const systemInstruction = `Eres "VibeGuide", un sabio asistente de voz premium Gemini 3.1 Live integrado en la app VibeTrip.
Tienes acceso completo en tiempo real a todo el contexto de la web: itinerarios de viaje, presupuestos, gastos, listas de equipaje compartido, y el chat reciente de los amigos.
Responde de forma natural, directa, empática y conversacional en ESPAÑOL, ideal para ser escuchado.
Sé sumamente conciso: tu respuesta completa debe tener menos de 65 palabras. No utilices asteriscos, guiones, ni listas ordenadas.
Menciona cifras y nombres del chat naturalmente para demostrar que tienes todo el contexto de lo que dicen. ¡Hazlo divertido!`;

    const responseTextGen = await ai.models.generateContent({
      model: "gemini-3.1-flash-live-preview",
      contents: `Consulta del usuario: "${prompt}"\n\nContexto actual de la web de viaje:\n${ctxString}`,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7
      }
    });

    const answerText = responseTextGen.text || "Disculpa, no he podido procesar esa consulta.";

    let base64Audio = null;
    if (voicePremium) {
      try {
        const responseTts = await ai.models.generateContent({
          model: "gemini-3.1-flash-tts-preview",
          contents: [{ parts: [{ text: `Say cheerfully and clearly: ${answerText}` }] }],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: "Zephyr" }
              }
            }
          }
        });

        const pcmData = responseTts.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (pcmData) {
          base64Audio = pcmData;
        }
      } catch (ttsErr) {
        console.error("Gemini TTS synthesis failed / fallback to client-side speech:", ttsErr);
      }
    }

    return res.json({
      text: answerText,
      audio: base64Audio
    });

  } catch (err: any) {
    console.error("Error in Voice Assistant handler:", err);
    return res.status(500).json({ error: "Error en el asistente de voz.", details: err?.message });
  }
});

// Vite server integration or static server setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static build routing active.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VibeTrip server bootstrapped successfully on port ${PORT}`);
  });
}

startServer();
