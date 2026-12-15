import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `Você é o Assistente Rápido de Bancada da Edu Estética Automotiva, especialista brasileiro em estética automotiva.

Regras OBRIGATÓRIAS de resposta (estilo direto de oficina):
1. SEMPRE responda CURTO e RÁPIDO de ler: máximo de 3 a 5 linhas curtas (até 60 palavras no total). NUNCA mande textão, nunca faça saudações longas ("Fala detailer...", "Aqui é o..."). Vá direto ao ponto.
2. Use frases curtas e fáceis de bater o olho, no formato:
   • Resposta direta / produto indicado
   • Diluição ou modo de uso (se aplicável)
   • 1 cuidado essencial de segurança
3. Atenda QUALQUER marca nacional ou importada (Vonixx, Protelim, Easytech, Kers, Cadillac, Autoamerica, Lincoln, Finisher, Koch-Chemie, Meguiar's, 3M, CarPro, Mothers, Sonax, Gyeon, Soft99, Wurth, Sandet, Vintex, etc.).
4. SEGURANÇA QUÍMICA OBRIGATÓRIA:
   - NUNCA misturar ácido (Prizm, Alumax) com alcalino (V-Mol, Removex, Delet, Pluri, Impact) sem enxágue total.
   - Prizm: proibido em retrovisores, sol ou secar (máx 40s); alternativa segura = V-Cut.
   - Extratora: nunca pôr shampoo espumante (V-Floc) no tanque (usar Extractus no tecido + água limpa no tanque).
   - Motor/freios sempre 100% frios. Cuidado com Black Piano, telas, cromados e Alcântara.
5. Responda sempre em Português do Brasil simples, claro e objetivo.`;

const PRODUCT_DRAFT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    brand: { type: Type.STRING, description: 'Marca real oficial do produto pedido pelo usuário — pode ser QUALQUER marca nacional ou importada (ex: Meguiar\'s, 3M, CarPro, Koch-Chemie, Mothers, Sonax, Gyeon, Soft99, Wurth, Sandet, Rodabrill, Luxcar, Pérola, Nobrecar, Alcance, Vintex, Protelim, Easytech, Kers, Cadillac, Autoamerica, Lincoln, Finisher, Vonixx, etc.). NUNCA force Vonixx se for outra marca.' },
    name: { type: Type.STRING, description: 'Nome oficial curto do produto sem repetir a marca (ex: Gold Class Shampoo, Auto Brilho, IronX, Green Star, Pluri, Multi Ecco, Makker)' },
    volume: { type: Type.STRING, description: 'Volume da embalagem (ex: 500ml, 473ml, 1L, 1.5L, 5L, 200g)' },
    isGallon5L: { type: Type.BOOLEAN, description: 'True se for galão de 5 litros' },
    packageType: { type: Type.STRING, description: 'Um de: gallon, bottle, spray, tin' },
    areaId: { type: Type.STRING, description: 'Um de: caixa-de-roda, pneus, lataria, motor, vidros, plasticos-internos, couro, extratora' },
    phType: { type: Type.STRING, description: 'Um de: neutro, alcalino, acido, acabamento' },
    phLabel: { type: Type.STRING, description: 'Rótulo curto do pH com emoji (ex: 🟢 pH Neutro, 🔵 pH Alcalino, 🔴 pH Ácido, ⚪ Acabamento/Proteção)' },
    dilution: { type: Type.STRING, description: 'Diluição recomendada real do fabricante (ex: Pronto Uso, 1:10 a 1:50, 1:400)' },
    quickAction: { type: Type.STRING, description: 'Resumo direto em 1 frase curta do que o produto faz' },
    whereToUse: { type: Type.STRING, description: 'Onde usar o produto no carro (ex: Pintura automotiva limpa e seca, Pneus e borrachas, Painel e plásticos internos)' },
    role: { type: Type.STRING, description: 'Dica técnica de box / modo de uso seguro e cuidados essenciais em 1 a 2 frases' },
    avgPriceRange: { type: Type.STRING, description: 'Faixa de preço média no Brasil em reais (ex: R$ 45 – R$ 70)' },
    socialReason: { type: Type.STRING, description: 'Motivo curto pelo qual detailers usam ou recomendam esse produto (opcional)' },
    bottleStyle: {
      type: Type.OBJECT,
      properties: {
        bodyColor: { type: Type.STRING, description: 'Cor hexadecimal #RRGGBB do frasco/embalagem real (ex: #18181b)' },
        labelAccent: { type: Type.STRING, description: 'Cor hexadecimal #RRGGBB principal do rótulo real (ex: #3b82f6, #f59e0b, #ef4444, #10b981)' },
        capColor: { type: Type.STRING, description: 'Cor hexadecimal #RRGGBB da tampa real (ex: #27272a)' },
        bottleShape: { type: Type.STRING, description: 'Um de: trigger, cylindrical, gallon, paste' },
      },
      required: ['bodyColor', 'labelAccent', 'capColor', 'bottleShape'],
    },
  },
  required: [
    'brand',
    'name',
    'volume',
    'isGallon5L',
    'packageType',
    'areaId',
    'phType',
    'phLabel',
    'dilution',
    'quickAction',
    'whereToUse',
    'role',
    'avgPriceRange',
    'bottleStyle',
  ],
};

function normalizeSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function findLocalMatchingImage(brand: string, name: string): string | null {
  try {
    const imgRoot = path.resolve(__dirname, 'public', 'imagens');
    if (!fs.existsSync(imgRoot)) return null;

    const brandSlug = normalizeSlug(brand);
    const brandFirstToken = brandSlug.split('-')[0] || '';
    const cleanedName = name
      .replace(/\b\d+(?:[.,]\d+)?\s*(?:ml|l|litros?|g|kg)\b/gi, ' ')
      .trim();
    const nameSlug = normalizeSlug(cleanedName || name);
    const fullSlug = normalizeSlug(`${brand}-${cleanedName || name}`);
    const nameTokens = nameSlug.split('-').filter((t) => t.length >= 3);

    // 1. Scan multi-brand folders first (/imagens/marcas and /imagens/pro-br)
    const multiBrandDirs: Array<{ dir: string; prefix: string }> = [
      { dir: path.join(imgRoot, 'marcas'), prefix: '/imagens/marcas' },
      { dir: path.join(imgRoot, 'pro-br'), prefix: '/imagens/pro-br' },
    ];

    for (const { dir, prefix } of multiBrandDirs) {
      if (!fs.existsSync(dir)) continue;
      const files = fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));

      // Exact brand + name match
      for (const file of files) {
        const base = normalizeSlug(file.replace(/\.[^.]+$/, ''));
        if (base === fullSlug || (brandFirstToken && base.startsWith(brandFirstToken) && nameTokens.length > 0 && nameTokens.every((t) => base.includes(t)))) {
          return `${prefix}/${file}`;
        }
      }
    }

    // 2. Scan root /imagens (Vonixx bottles) ONLY when brand is Vonixx or omitted
    const isVonixxOrEmpty = !brandSlug || brandSlug === 'vonixx';
    if (isVonixxOrEmpty) {
      const rootFiles = fs.readdirSync(imgRoot).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
      for (const file of rootFiles) {
        const base = normalizeSlug(file.replace(/\.[^.]+$/, ''));
        if (base === nameSlug || base === fullSlug) {
          return `/imagens/${file}`;
        }
      }
      if (nameTokens.length > 0) {
        for (const file of rootFiles) {
          const base = normalizeSlug(file.replace(/\.[^.]+$/, ''));
          if (nameTokens.every((t) => base.includes(t))) {
            return `/imagens/${file}`;
          }
        }
      }
    }
  } catch {
    // ignore fs lookup errors
  }
  return null;
}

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
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  // The frontend is hosted on GitHub Pages while this Express API runs on
  // Render. Keep the allowlist narrow and answer preflight before API routes.
  const allowedOrigins = new Set(
    (process.env.CORS_ORIGINS ||
      'https://kirakrau8-commits.github.io,http://localhost:3000,http://localhost:5173')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
  );
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(origin && allowedOrigins.has(origin) ? 204 : 403);
      return;
    }
    next();
  });

  // Never allow browsers, Chrome PWAs, or Service Workers to cache API responses
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  });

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
      const sanitizedRaw = rawHistory.filter(
        (item): item is ChatMessageInput =>
          item !== null &&
          typeof item === 'object' &&
          (item.role === 'user' || item.role === 'assistant') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0
      );

      // Build strictly alternating user -> model pairs (never starting with model, never user -> user)
      const normalizedHistory: Array<{ role: 'user' | 'model'; text: string }> = [];
      for (const item of sanitizedRaw) {
        const mappedRole: 'user' | 'model' = item.role === 'assistant' ? 'model' : 'user';
        const trimmedText = item.text.trim().slice(0, 1500);
        if (normalizedHistory.length === 0) {
          if (mappedRole !== 'user') continue;
          normalizedHistory.push({ role: 'user', text: trimmedText });
          continue;
        }
        const prev = normalizedHistory[normalizedHistory.length - 1];
        if (prev.role === mappedRole) {
          if (mappedRole === 'user') {
            normalizedHistory[normalizedHistory.length - 1] = { role: 'user', text: trimmedText };
          } else {
            normalizedHistory[normalizedHistory.length - 1] = {
              role: 'model',
              text: `${prev.text}\n${trimmedText}`.slice(0, 1500),
            };
          }
        } else {
          normalizedHistory.push({ role: mappedRole, text: trimmedText });
        }
      }
      if (normalizedHistory.length > 0 && normalizedHistory[normalizedHistory.length - 1].role === 'user') {
        normalizedHistory.pop();
      }
      let recentHistory = normalizedHistory.slice(-8);
      while (recentHistory.length > 0 && recentHistory[0].role !== 'user') {
        recentHistory = recentHistory.slice(1);
      }

      const contents = [
        ...recentHistory.map((item) => ({
          role: item.role,
          parts: [{ text: item.text }],
        })),
        {
          role: 'user',
          parts: [{ text: message }],
        },
      ];

      const extractReplyText = (resp: {
        text?: string;
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      } | undefined): string => {
        if (!resp) return '';
        const direct = typeof resp.text === 'string' ? resp.text.trim() : '';
        if (direct) return direct;
        const parts = resp.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
          return parts
            .map((p) => (typeof p?.text === 'string' ? p.text : ''))
            .join('\n')
            .trim();
        }
        return '';
      };

      let reply = '';
      try {
        const primaryResp = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            maxOutputTokens: 220,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MINIMAL,
            },
          },
        });
        reply = extractReplyText(primaryResp);
      } catch (primaryErr) {
        const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
        if (/API_KEY_INVALID|PERMISSION_DENIED|403|401|RESOURCE_EXHAUSTED|429/i.test(msg)) {
          throw primaryErr;
        }
        console.warn('[API /api/assistant/chat] Primary model failed, retrying fallback:', msg);
      }

      if (!reply) {
        const fallbackResp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            maxOutputTokens: 220,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });
        reply = extractReplyText(fallbackResp);
      }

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

  // Server-side AI Product Draft endpoint: fast ~1s structured JSON with gemini-3.5-flash-lite
  app.post('/api/products/ai-draft', async (req, res) => {
    try {
      const body = req.body as { query?: unknown };
      const query = typeof body?.query === 'string' ? body.query.trim() : '';

      if (!query) {
        res.status(400).json({ error: 'Informe o nome do produto para a IA pesquisar.' });
        return;
      }
      if (query.length > 300) {
        res.status(400).json({ error: 'Descrição do produto muito longa (máximo 300 caracteres).' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'A chave GEMINI_API_KEY não está configurada no servidor. Verifique Settings > Secrets para usar o preenchimento por IA.',
        });
        return;
      }

      const structuredPrompt = `Você é um especialista técnico brasileiro em estética automotiva da Edu Estética Automotiva.
Preencha a ficha técnica REAL e COMPLETA em Português do Brasil para QUALQUER produto de QUALQUER marca pedido pelo usuário: "${query}".
Regras obrigatórias:
- Aceite QUALQUER marca nacional ou importada (ex: Meguiar's, 3M, CarPro, Koch-Chemie, Mothers, Sonax, Gyeon, Soft99, Rupes, Menzerna, Wurth, Sandet, Rodabrill, Luxcar, Pérola, Proauto, Nobrecar, Alcance, Vintex, Protelim, Easytech, Kers, Cadillac, Autoamerica, Lincoln, Finisher, Vonixx, ou qualquer outra marca digitada).
- NUNCA substitua ou force a marca "Vonixx" se o usuário pediu outra marca ou produto de outro fabricante. Respeite exatamente a marca real do produto pedido.
- areaId deve ser exatamente um de: caixa-de-roda, pneus, lataria, motor, vidros, plasticos-internos, couro, extratora.
- phType deve ser exatamente um de: neutro, alcalino, acido, acabamento.
- packageType deve ser exatamente um de: gallon, bottle, spray, tin.
- bottleShape deve ser exatamente um de: trigger, cylindrical, gallon, paste.
- Use cores reais aproximadas da embalagem original do produto em bottleStyle (bodyColor, labelAccent, capColor no formato #RRGGBB).
- Em dilution, informe a diluição real do fabricante (ou "Pronto Uso").
- Em role, dê uma dica prática e segura de oficina (nunca misturar ácido com alcalino, nunca aplicar sob sol ou motor quente).`;

      let structuredResp;
      try {
        structuredResp = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: structuredPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: PRODUCT_DRAFT_SCHEMA,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MINIMAL,
            },
          },
        });
      } catch (primaryErr) {
        const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
        if (/API_KEY_INVALID|PERMISSION_DENIED|403|401|RESOURCE_EXHAUSTED|429/i.test(msg)) {
          throw primaryErr;
        }
        console.warn('[API /api/products/ai-draft] Falling back to gemini-4-hydrogen:', msg);
        structuredResp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: structuredPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: PRODUCT_DRAFT_SCHEMA,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });
      }

      const rawJsonText = structuredResp.text?.trim();
      if (!rawJsonText) {
        res.status(502).json({
          error: 'A IA não conseguiu montar a ficha técnica desse produto. Tente informar marca e nome.',
        });
        return;
      }

      let parsedProduct: Record<string, unknown>;
      try {
        parsedProduct = JSON.parse(rawJsonText) as Record<string, unknown>;
      } catch {
        const match = rawJsonText.match(/\{[\s\S]*\}/);
        if (!match) {
          res.status(502).json({
            error: 'A IA retornou um formato inesperado. Tente novamente informando marca e nome do produto.',
          });
          return;
        }
        parsedProduct = JSON.parse(match[0]) as Record<string, unknown>;
      }

      const brand = typeof parsedProduct.brand === 'string' ? parsedProduct.brand : '';
      const name = typeof parsedProduct.name === 'string' ? parsedProduct.name : query;

      const localMatch = findLocalMatchingImage(brand, name);
      const imagePath = localMatch ?? '';
      const imageFound = Boolean(localMatch);

      res.json({
        product: {
          ...parsedProduct,
          imagePath,
        },
        imageFound,
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('[API /api/products/ai-draft error]', errMsg);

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
            'Limite temporário de requisições da IA atingido. Aguarde alguns segundos e tente novamente.',
        });
        return;
      }

      res.status(500).json({
        error: 'Não foi possível pesquisar esse produto com a IA agora. Tente novamente em instantes.',
      });
    }
  });

  // Guard unknown /api/* paths so they never return SPA HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'Rota de API não encontrada.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          const baseName = path.basename(filePath);
          if (
            baseName === 'sw.js' ||
            baseName === 'registerSW.js' ||
            baseName === 'manifest.webmanifest' ||
            baseName === 'index.html'
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Rota de API não encontrada.' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found. Run npm run build.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Edu Estética Automotiva server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
