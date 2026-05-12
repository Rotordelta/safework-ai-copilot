import express from 'express';
import cors from 'cors';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Copilot requires CORS to be open for its domains
app.use(cors({ origin: '*' }));
app.use(express.json());

// Serve the manifest and openapi spec for Copilot Discovery
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to allow parsing OpenAI if requested, but we still use our Gemini backend to actually build the SWP perfectly
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const API_SECRET = process.env.COPILOT_SECRET_KEY || "change-this-secret-key";

app.post('/generate-swp', async (req, res) => {
    // 1. Security Check: Block unauthorized requests
    const authHeader = req.headers.authorization;
    if (!authHeader || authHeader !== `Bearer ${API_SECRET}`) {
        console.warn("[Security] Blocked unauthorized access attempt.");
        return res.status(401).json({ error: "Unauthorized. Invalid token." });
    }

    const { task_description } = req.body;
    
    // 2. Input Sanitization: Prevent massive payloads
    if (!task_description || typeof task_description !== 'string' || task_description.length > 2000) {
        return res.status(400).json({ error: "Invalid or overly long task_description" });
    }

    try {
        console.log(`[Copilot Request] Generating SWP for: ${task_description}`);
        const prompt = `
        Role: Senior Health & Safety Specialist. 
        Generate a JSON Safe Work Procedure and Risk Assessment for: ${task_description}
        
        Strictly adhere to this format. DO NOT return markdown, only return the JSON object.
        Structure:
        {
          "title": "string",
          "number": "string",
          "site": "string",
          "ppe": ["string"],
          "hazards": ["string"],
          "steps": [
            { "stepNumber": 1, "workSequence": "string", "keyPoints": { "safety": ["string"], "quality": ["string"], "environment": ["string"] } }
          ],
          "riskAssessmentRows": [
            { 
               "step": "string", "hazards": "string", "controls": "string", 
               "initialRisk": {"s": 1, "l": 1, "r": 1}, 
               "correctiveActions": "string", 
               "residualRisk": {"s": 1, "l": 1, "r": 1}, 
               "who": "string", "when": "string" 
            }
          ]
        }`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { 
                responseMimeType: "application/json"
            }
        });

        const data = JSON.parse(response.text);
        res.json(data);
    } catch (error) {
        console.error("Error generating SWP for Copilot:", error);
        res.status(500).json({ error: "Failed to generate SWP from Copilot request." });
    }
});

if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 8080;
    app.listen(PORT, () => {
        console.log(`SafeWork AI Copilot Plugin running on port ${PORT}`);
        console.log(`Copilot Manifest URL: http://localhost:${PORT}/.well-known/ai-plugin.json`);
    });
}

export default app;
