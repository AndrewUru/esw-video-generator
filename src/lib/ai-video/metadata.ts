const MAX_TAGS = 8;
const MAX_TAG_LENGTH = 24;

export function normalizeObjective(value: string | undefined): string | undefined {
  const normalizedValue = value?.replace(/\s+/g, " ").trim();
  return normalizedValue ? normalizedValue.slice(0, 180) : undefined;
}

export function parseTagInput(value: string | undefined): string[] {
  const rawTags = value?.split(/[,\n]/) ?? [];
  const tags: string[] = [];

  for (const rawTag of rawTags) {
    const normalizedTag = rawTag
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^#+/, "")
      .slice(0, MAX_TAG_LENGTH);
    const comparableTag = normalizedTag.toLocaleLowerCase("es");

    if (
      normalizedTag &&
      !tags.some((tag) => tag.toLocaleLowerCase("es") === comparableTag)
    ) {
      tags.push(normalizedTag);
    }

    if (tags.length >= MAX_TAGS) {
      break;
    }
  }

  return tags;
}

export function formatTagInput(tags: string[] | undefined): string {
  return parseTagInput(tags?.join(", ")).join(", ");
}
