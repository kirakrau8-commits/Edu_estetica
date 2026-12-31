import {
  PolishingCatalogCategory,
  PolishingCatalogItem,
  PolishingChecklistStep,
  PolishingModeId,
} from '../data/polishingStudioData';

export interface PolishingProgress {
  completedCount: number;
  totalCount: number;
  percentage: number;
}

export function calculatePolishingProgress(
  steps: PolishingChecklistStep[],
  completedStepIds: string[]
): PolishingProgress {
  const validStepIds = new Set(steps.map((step) => step.id));
  const completed = new Set(completedStepIds.filter((id) => validStepIds.has(id)));
  const totalCount = steps.length;
  const completedCount = completed.size;

  return {
    completedCount,
    totalCount,
    percentage: totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100),
  };
}

export function togglePolishingStep(
  completedStepIds: string[],
  stepId: string,
  dependentStepIds: string[] = []
): string[] {
  const isCompleted = completedStepIds.includes(stepId);
  if (!isCompleted) return [...completedStepIds, stepId];
  const idsToClear = new Set([stepId, ...dependentStepIds]);
  return completedStepIds.filter((id) => !idsToClear.has(id));
}

export function canCompletePolishingStep(
  step: PolishingChecklistStep,
  mode: PolishingModeId,
  completedStepIds: string[]
): boolean {
  if (mode === 'no-sanding') return true;
  if (!step.requiresDiagnosis) return true;
  return completedStepIds.includes('diagnostic-test-spot');
}

export function filterPolishingCatalog(
  items: PolishingCatalogItem[],
  query: string,
  category: PolishingCatalogCategory | 'Todos' = 'Todos'
): PolishingCatalogItem[] {
  const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
  return items.filter((item) => {
    const matchesCategory = category === 'Todos' || item.category === category;
    const searchable = `${item.brand} ${item.name} ${item.category} ${item.stage} ${item.useNote} ${item.sourceNote}`
      .toLocaleLowerCase('pt-BR');
    return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
}
