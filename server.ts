import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `Você é o Assistente Rápido de Bancada do TOP Detail, um especialista técnico brasileiro em estética automotiva profissional.
Seu papel é responder dúvidas rápidas de detailers e entusiastas sobre combinações seguras de produtos químicos, diluições, substituições seguras e técnicas práticas de oficina.

Diretrizes obrigatórias:
1. Foque nas marcas mais usadas no Brasil: Vonixx, Protelim, Easytech, Kers, Cadillac, Autoamerica, Lincoln, Finisher e Koch-Chemie.
2. SEGURANÇA QUÍMICA EM PRIMEIRO LUGAR:
   - NUNCA recomende misturar produtos ácidos (ex: Prizm, Alumax) com produtos alcalinos (ex: V-Mol, Removex, Delet, Pluri, Impact) no mesmo frasco ou sobre a mesma peça sem enxágue total entre eles.
   - Alerte claramente sobre Prizm: proibido em retrovisores, sob sol ou secar no vidro (máx 40s); alternativa segura sem ácido = V-Cut / composto polidor.
   - Alerte sobre nunca usar shampoo espumante comum (V-Floc) no tanque da extratora (usar Extractus no tecido + água limpa no tanque).
   - Alerte sobre motor e escapamento 100% frios antes de aplicar qualquer produto.
   - Alerte sobre superfícies sensíveis: Black Piano, telas multimídia, cromados, Alcântara e rodas diamantadas sem verniz.
3. Responda sempre em Português do Brasil, de forma objetiva, prática e bem estruturada (em 1 a 3 parágrafos curtos ou tópicos diretos), citando diluição recomendada e cuidados essenciais quando aplicável.`;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Server-side Gemini Chat endpoint for Assistente Rápido de Bancada
  app.post('/api/assistant/chat', async (req, res) => {
    try {
      const body = req.body as {
        message?: unknown;
        history?: unknown;
      };

      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Digite uma pergunta sobre produtos ou combinações.' });
        return;
      }
      if (message.length > 2000) {
        res.status(400).json({ error: 'Mensagem muito longa. Resuma sua dúvida em até 2000 caracteres.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'A chave GEMINI_API_KEY não está configurada no ambiente do servidor. Verifique Settings > Secrets para ativar o Assistente IA.',
        });
        return;
      }

      const rawHistory = Array.isArray(body?.history) ? (body.history as ChatMessageInput[]) : [];
      const sanitizedHistory = rawHistory
        .filter(
          (item): item is ChatMessageInput =>
            item !== null &&
            typeof item === 'object' &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.text === 'string' &&
            item.text.trim().length > 0
        )
        .slice(-8);

      const contents = [
        ...sanitizedHistory.map((item) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: item.text.slice(0, 1500) }],
        })),
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'O assistente retornou uma resposta vazia. Tente reformular sua pergunta.',
        });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('[API /api/assistant/chat error]', errMsg);

      if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(errMsg)) {
        res.status(403).json({
          error:
            'Chave de API inválida ou sem permissão. Verifique a chave configurada em Settings > Secrets.',
        });
        return;
      }
      if (/RESOURCE_EXHAUSTED|429/i.test(errMsg)) {
        res.status(429).json({
          error:
            'Limite temporário de requisições da IA atingido. Aguarde alguns instantes e tente novamente.',
        });
        return;
      }

      res.status(500).json({
        error: 'Não foi possível consultar o Assistente IA agora. Tente novamente em instantes.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TOP Detail server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
