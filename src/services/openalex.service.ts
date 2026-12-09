export interface OpenAlexTopicItem {
  id: string;
  name: string;
  description: string;
  field: string;
  domain: string;
  wikipediaUrl: string | null;
  worksCount: number;
}

interface RawOpenAlexTopic {
  id: string;
  display_name?: string;
  description?: string;
  works_count?: number;
  ids?: {
    openalex?: string;
    wikipedia?: string;
  };
  field?: {
    display_name?: string;
  };
  domain?: {
    display_name?: string;
  };
}

export function trimTopicToMax50(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 50) return clean;
  const sliced = clean.slice(0, 50);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 20 ? sliced.slice(0, lastSpace) : sliced).trim();
}

export async function searchOpenAlexTopics(
  query: string,
  limit = 8
): Promise<OpenAlexTopicItem[]> {
  const trimmed = query.trim();
  const params = new URLSearchParams({
    'per-page': String(limit),
    select: 'id,display_name,description,ids,field,domain,works_count',
  });

  if (trimmed) {
    params.set('search', trimmed);
  } else {
    params.set('sort', 'works_count:desc');
  }

  const apiKey = import.meta.env.VITE_OPENALEX_API_KEY as string | undefined;
  if (apiKey?.trim()) {
    params.set('api_key', apiKey.trim());
  }

  const response = await fetch(`https://api.openalex.org/topics?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`OpenAlex lookup failed (${response.status})`);
  }

  const json = (await response.json()) as { results?: RawOpenAlexTopic[] };
  return (json.results ?? [])
    .filter((item) => Boolean(item.display_name))
    .map((item) => ({
      id: item.id,
      name: item.display_name!,
      description: item.description ?? '',
      field: item.field?.display_name ?? item.domain?.display_name ?? 'OpenAlex Research',
      domain: item.domain?.display_name ?? 'General',
      wikipediaUrl: item.ids?.wikipedia ?? null,
      worksCount: item.works_count ?? 0,
    }));
}
