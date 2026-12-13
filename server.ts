import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `Você é o Assistente Rápido de Bancada da Edu Estética Automotiva, um especialista técnico brasileiro em estética automotiva profissional.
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

const PRODUCT_DRAFT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    brand: { type: Type.STRING, description: 'Marca oficial do produto (ex: Vonixx, Protelim, Easytech, Kers, Cadillac, Autoamerica, Lincoln, Finisher, CarPro, Koch-Chemie)' },
    name: { type: Type.STRING, description: 'Nome oficial curto do produto sem repetir a marca (ex: Makker, V-Floc, Pluri, Multi Ecco, IronX)' },
    volume: { type: Type.STRING, description: 'Volume da embalagem (ex: 500ml, 1.5L, 5L, 200g)' },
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
    const imgDir = path.resolve(__dirname, 'public', 'imagens');
    if (!fs.existsSync(imgDir)) return null;
    const files = fs.readdirSync(imgDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
    const nameSlug = normalizeSlug(name);
    const fullSlug = normalizeSlug(`${brand}-${name}`);
    const tokens = nameSlug.split('-').filter((t) => t.length >= 3);

    for (const file of files) {
      const base = normalizeSlug(file.replace(/\.[^.]+$/, ''));
      if (base === nameSlug || base === fullSlug) {
        return `/imagens/${file}`;
      }
    }
    if (tokens.length > 0) {
      for (const file of files) {
        const base = normalizeSlug(file.replace(/\.[^.]+$/, ''));
        if (tokens.every((t) => base.includes(t))) {
          return `/imagens/${file}`;
        }
      }
    }
  } catch {
    // ignore fs lookup errors
  }
  return null;
}

function isSafePublicHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^fc00:|^fe80:|^fd/i.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function extractImageFromHtml(html: string, baseUrl: string): string | null {
  const candidates: string[] = [];

  // 1. og:image and twitter:image meta tags
  const metaRegex = /<meta\s+[^>]*?(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image)["'][^>]*?content=["']([^"']+)["'][^>]*?>/gi;
  const metaRegexRev = /<meta\s+[^>]*?content=["']([^"']+)["'][^>]*?(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image)["'][^>]*?>/gi;

  for (const rx of [metaRegex, metaRegexRev]) {
    let m: RegExpExecArray | null;
    while ((m = rx.exec(html)) !== null) {
      if (m[1]) candidates.push(m[1].trim());
    }
  }

  // 2. JSON-LD Product image
  const ldRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch: RegExpExecArray | null;
  while ((ldMatch = ldRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && typeof item === 'object' && item.image) {
          if (typeof item.image === 'string') {
            candidates.push(item.image.trim());
          } else if (Array.isArray(item.image) && typeof item.image[0] === 'string') {
            candidates.push(item.image[0].trim());
          } else if (typeof item.image === 'object' && typeof item.image.url === 'string') {
            candidates.push(item.image.url.trim());
          }
        }
      }
    } catch {
      // ignore invalid JSON-LD
    }
  }

  for (const raw of candidates) {
    try {
      const resolved = new URL(raw, baseUrl).toString();
      if (
        isSafePublicHttpUrl(resolved) &&
        !/logo|favicon|sprite|icon|placeholder|avatar/i.test(resolved)
      ) {
        return resolved;
      }
    } catch {
      // skip invalid URL
    }
  }
  return null;
}

async function tryResolveProductPhotoFromUrls(
  urls: string[]
): Promise<{ imagePath: string; imageSourceUrl?: string } | null> {
  const uniqueUrls = Array.from(new Set(urls)).filter(isSafePublicHttpUrl).slice(0, 3);
  if (uniqueUrls.length === 0) return null;

  const probes = uniqueUrls.map(async (url) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2200);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        redirect: 'follow',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; EduEsteticaBot/1.0; +https://eduestetica.local)',
          Accept: 'text/html,application/xhtml+xml,image/*;q=0.8',
        },
      });
      clearTimeout(timeout);
      if (!response.ok) throw new Error('not ok');

      const contentType = response.headers.get('content-type') || '';
      if (contentType.startsWith('image/')) {
        return { imagePath: response.url || url, imageSourceUrl: url };
      }
      if (!contentType.includes('text/html')) throw new Error('not html');

      const html = (await response.text()).slice(0, 90000);
      const extracted = extractImageFromHtml(html, response.url || url);
      if (extracted) {
        return { imagePath: extracted, imageSourceUrl: response.url || url };
      }
      throw new Error('no image');
    } catch (err) {
      clearTimeout(timeout);
      throw err;
    }
  });

  try {
    return await Promise.any(probes);
  } catch {
    return null;
  }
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

  // Server-side AI Product Draft endpoint: fast structured JSON + parallel time-boxed grounded photo resolution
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
Preencha a ficha técnica REAL e COMPLETA em Português do Brasil para o produto de estética automotiva pedido pelo detailer: "${query}".
Regras obrigatórias:
- Baseie-se nas especificações reais do fabricante no Brasil (Vonixx, Protelim, Easytech, Kers, Cadillac, Autoamerica, Lincoln, Finisher, CarPro, Koch-Chemie, etc.).
- areaId deve ser exatamente um de: caixa-de-roda, pneus, lataria, motor, vidros, plasticos-internos, couro, extratora.
- phType deve ser exatamente um de: neutro, alcalino, acido, acabamento.
- packageType deve ser exatamente um de: gallon, bottle, spray, tin.
- bottleShape deve ser exatamente um de: trigger, cylindrical, gallon, paste.
- Use cores reais aproximadas da embalagem original do produto em bottleStyle (bodyColor, labelAccent, capColor no formato #RRGGBB).
- Em dilution, informe a diluição real do fabricante (ou "Pronto Uso").
- Em role, dê uma dica prática e segura de oficina (nunca misturar ácido com alcalino, nunca aplicar sob sol ou motor quente).`;

      // Single combined Gemini call with Google Search grounding + structured JSON output
      let structuredResp;
      try {
        structuredResp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: structuredPrompt,
          config: {
            tools: [{ googleSearch: {} }],
            responseMimeType: 'application/json',
            responseSchema: PRODUCT_DRAFT_SCHEMA,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });
      } catch (combinedErr) {
        console.warn(
          '[API /api/products/ai-draft] Combined search+schema retry without tools:',
          combinedErr instanceof Error ? combinedErr.message : String(combinedErr)
        );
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

      const groundedUrls: string[] = [];
      const chunks =
        structuredResp.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      for (const chunk of chunks) {
        const uri = (chunk as { web?: { uri?: string } })?.web?.uri;
        if (typeof uri === 'string' && uri.trim()) {
          groundedUrls.push(uri.trim());
        }
      }

      const rawJsonText = structuredResp.text?.trim();
      if (!rawJsonText) {
        res.status(502).json({
          error: 'A IA não conseguiu montar a ficha técnica desse produto. Tente informar marca e nome.',
        });
        return;
      }

      const parsedProduct = JSON.parse(rawJsonText) as Record<string, unknown>;
      const brand = typeof parsedProduct.brand === 'string' ? parsedProduct.brand : '';
      const name = typeof parsedProduct.name === 'string' ? parsedProduct.name : query;

      // Resolve product photo (local matched photo first, then fast parallel og:image extraction from grounded pages)
      let imagePath = '';
      let imageSourceUrl: string | undefined;
      let imageFound = false;

      const localMatch = findLocalMatchingImage(brand, name);
      if (localMatch) {
        imagePath = localMatch;
        imageFound = true;
      } else if (groundedUrls.length > 0) {
        const resolvedPhoto = await tryResolveProductPhotoFromUrls(groundedUrls);
        if (resolvedPhoto) {
          imagePath = resolvedPhoto.imagePath;
          imageSourceUrl = resolvedPhoto.imageSourceUrl;
          imageFound = true;
        }
      }

      res.json({
        product: {
          ...parsedProduct,
          imagePath,
          imageSourceUrl,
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
    console.log(`Edu Estética Automotiva server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
