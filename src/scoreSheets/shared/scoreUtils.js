export const getAllCategories = (schema) => {
  if (schema.type === "sectioned") return schema.sections.flatMap(s => s.categories);
  if (schema.type === "duel") return [];
  if (schema.type === "uno") return [];
  if (schema.type === "rummikub") return [];
  if (schema.type === "dicethrone") return [];
  if (schema.type === "splendorduel") return [];
  return schema.categories || [];
};

/** 점수 없이 바로 끝난 승리(7원더스 대결의 군사·과학)를 골랐으면 그 승리 조건, 아니면 undefined */
export const instantWinOf = (schema, winCondition) => schema?.winConditions?.find(w => w.instant && w.key === winCondition);

export const cl = (item, lang) => (lang === 'en' && item.labelEn) ? item.labelEn : item.label;
