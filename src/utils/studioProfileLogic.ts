export interface StudioContactProfile {
  nomeEstetica: string;
  whatsapp: string;
  instagram: string;
  endereco: string;
  email: string;
  chavePix: string;
  mensagemRodape: string;
  proximoNumeroOS: number;
}

export const STUDIO_PROFILE_STORAGE_KEY = 'edu_estetica_studio_profile_v1';

export const DEFAULT_STUDIO_PROFILE: StudioContactProfile = {
  nomeEstetica: 'Edu Estética Automotiva',
  whatsapp: '',
  instagram: '',
  endereco: '',
  email: '',
  chavePix: '',
  mensagemRodape: 'Obrigado pela preferência!',
  proximoNumeroOS: 101,
};

function cleanStr(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().replace(/\s+/g, ' ');
}

export function normalizeStudioProfile(
  raw: unknown
): StudioContactProfile {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawOs = Number(obj.proximoNumeroOS);
  const proximoNumeroOS =
    Number.isFinite(rawOs) && rawOs >= 1 ? Math.floor(rawOs) : DEFAULT_STUDIO_PROFILE.proximoNumeroOS;

  return {
    nomeEstetica:
      cleanStr(obj.nomeEstetica) || DEFAULT_STUDIO_PROFILE.nomeEstetica,
    whatsapp: cleanStr(obj.whatsapp),
    instagram: cleanStr(obj.instagram),
    endereco: cleanStr(obj.endereco),
    email: cleanStr(obj.email),
    chavePix: cleanStr(obj.chavePix),
    mensagemRodape:
      cleanStr(obj.mensagemRodape) || DEFAULT_STUDIO_PROFILE.mensagemRodape,
    proximoNumeroOS,
  };
}

export function loadStudioProfile(): StudioContactProfile {
  try {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_STUDIO_PROFILE };
    const saved = localStorage.getItem(STUDIO_PROFILE_STORAGE_KEY);
    if (!saved) return { ...DEFAULT_STUDIO_PROFILE };
    return normalizeStudioProfile(JSON.parse(saved));
  } catch {
    return { ...DEFAULT_STUDIO_PROFILE };
  }
}

export function saveStudioProfile(
  profile: Partial<StudioContactProfile>
): StudioContactProfile {
  const merged = normalizeStudioProfile({
    ...loadStudioProfile(),
    ...profile,
  });
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STUDIO_PROFILE_STORAGE_KEY, JSON.stringify(merged));
    }
  } catch {
    // ignore storage quota errors
  }
  return merged;
}

export function consumeNextOsNumber(): string {
  const current = loadStudioProfile();
  const osNum = `#${current.proximoNumeroOS}`;
  saveStudioProfile({ proximoNumeroOS: current.proximoNumeroOS + 1 });
  return osNum;
}

export function formatStudioContactLines(
  profile: StudioContactProfile
): string[] {
  const lines: string[] = [];
  if (profile.whatsapp) {
    lines.push(`WhatsApp: ${profile.whatsapp}`);
  }
  if (profile.instagram) {
    const handle = profile.instagram.startsWith('@')
      ? profile.instagram
      : `@${profile.instagram}`;
    lines.push(`Instagram: ${handle}`);
  }
  if (profile.endereco) {
    lines.push(profile.endereco);
  }
  if (profile.email) {
    lines.push(profile.email);
  }
  return lines;
}
