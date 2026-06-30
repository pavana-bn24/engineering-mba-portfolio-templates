export function formatTechList(techs: string[], maxShown = 4): string {
  if (techs.length === 0) return "";
  const shown = techs.slice(0, maxShown);
  const extra = techs.length - maxShown;
  const list = shown.join(" · ");
  return extra > 0 ? `${list} · +${extra}` : list;
}
