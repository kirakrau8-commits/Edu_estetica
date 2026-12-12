import {
  VS_CODE_NAV_TREE,
  NavFolderNode,
  WorkspaceViewId,
} from '../data/navigationTree';
import {
  STRENGTH_CATALOG_TOPICS,
  StrengthCatalogProduct,
  StrengthCatalogTopic,
  StrengthLevel,
} from '../data/strengthCatalogData';

export interface BreadcrumbSegment {
  label: string;
  folderId?: NavFolderNode['id'];
  viewId?: WorkspaceViewId;
  subtopicId?: string;
}

export function extractTopicIdFromView(viewId: WorkspaceViewId): string | null {
  if (viewId.startsWith('topic:')) {
    return viewId.slice('topic:'.length);
  }
  return null;
}

export function getStrengthTopicById(topicId: string): StrengthCatalogTopic | null {
  return STRENGTH_CATALOG_TOPICS.find((t) => t.id === topicId) ?? null;
}

export function findNavFolderForView(viewId: WorkspaceViewId): NavFolderNode | null {
  for (const folder of VS_CODE_NAV_TREE) {
    if (folder.items.some((item) => item.id === viewId)) {
      return folder;
    }
  }
  return null;
}

export function getBreadcrumbPath(
  viewId: WorkspaceViewId,
  options?: {
    subtopicId?: string;
    searchQuery?: string;
  }
): BreadcrumbSegment[] {
  const query = options?.searchQuery?.trim();
  if (query && query.length > 0) {
    return [
      { label: 'Busca Inteligente' },
      { label: `"${query}"` },
    ];
  }

  const folder = findNavFolderForView(viewId);
  const leaf = folder?.items.find((i) => i.id === viewId);

  const segments: BreadcrumbSegment[] = [];
  if (folder) {
    segments.push({ label: folder.label, folderId: folder.id });
  }
  if (leaf) {
    segments.push({ label: leaf.label, viewId: leaf.id });
  }

  const topicId = extractTopicIdFromView(viewId);
  if (topicId) {
    const topic = getStrengthTopicById(topicId);
    if (topic) {
      const targetSubId = options?.subtopicId || topic.defaultSubtopicId;
      const sub = topic.subtopics.find((s) => s.id === targetSubId);
      if (sub) {
        segments.push({
          label: sub.label,
          viewId,
          subtopicId: sub.id,
        });
      }
    }
  }

  return segments.length > 0 ? segments : [{ label: 'Visão Geral' }];
}

export function getTopicProductsForSubtopic(
  topic: StrengthCatalogTopic,
  subtopicId: string,
  brandFilter: string = 'Todas'
): StrengthCatalogProduct[] {
  return topic.products.filter((prod) => {
    const matchesSub = subtopicId === 'all' || prod.subtopicId === subtopicId;
    const matchesBrand = brandFilter === 'Todas' || prod.brand === brandFilter;
    return matchesSub && matchesBrand;
  });
}

export function groupProductsByStrength(
  products: StrengthCatalogProduct[]
): Record<StrengthLevel, StrengthCatalogProduct[]> {
  const grouped: Record<StrengthLevel, StrengthCatalogProduct[]> = {
    fraco: [],
    medio: [],
    forte: [],
  };
  for (const prod of products) {
    grouped[prod.strength].push(prod);
  }
  return grouped;
}

export function getAvailableBrandsForTopic(
  topic: StrengthCatalogTopic,
  subtopicId: string
): string[] {
  const seen = new Set<string>();
  for (const prod of topic.products) {
    if (subtopicId === 'all' || prod.subtopicId === subtopicId) {
      seen.add(prod.brand);
    }
  }
  return Array.from(seen).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

export function searchStrengthCatalog(query: string): Array<{
  topic: StrengthCatalogTopic;
  product: StrengthCatalogProduct;
}> {
  const normalized = query
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const results: Array<{ topic: StrengthCatalogTopic; product: StrengthCatalogProduct }> = [];

  for (const topic of STRENGTH_CATALOG_TOPICS) {
    for (const product of topic.products) {
      const subLabel =
        topic.subtopics.find((s) => s.id === product.subtopicId)?.label ?? '';
      const haystack = `${topic.title} ${topic.folderLabel} ${subLabel} ${product.officialName} ${product.brand} ${product.summary} ${product.howToUse}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      if (tokens.every((tok) => haystack.includes(tok))) {
        results.push({ topic, product });
      }
    }
  }

  return results;
}
