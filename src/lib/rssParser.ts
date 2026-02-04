import { NewsItem, NewsSource } from '@/types/task';

const CORS_PROXY = 'https://api.allorigins.win/raw?url=';

function countReplacementChars(text: string): number {
  return (text.match(/\uFFFD/g) || []).length;
}

function decodeResponseText(buffer: ArrayBuffer): string {
  const utf8 = new TextDecoder('utf-8').decode(buffer);
  const latin1 = new TextDecoder('iso-8859-1').decode(buffer);

  const utf8Bad = countReplacementChars(utf8);
  const latin1Bad = countReplacementChars(latin1);

  return latin1Bad < utf8Bad ? latin1 : utf8;
}

function fixMojibake(text: string): string {
  return text
    .replace(/â€“/g, '–')
    .replace(/â€”/g, '—')
    .replace(/â€œ/g, '“')
    .replace(/â€/g, '”')
    .replace(/â€˜/g, '‘')
    .replace(/â€™/g, '’')
    .replace(/â€¢/g, '•')
    .replace(/Ã§/g, 'ç')
    .replace(/Ã£/g, 'ã')
    .replace(/Ã¡/g, 'á')
    .replace(/Ã¢/g, 'â')
    .replace(/Ã¤/g, 'ä')
    .replace(/Ã©/g, 'é')
    .replace(/Ãª/g, 'ê')
    .replace(/Ã­/g, 'í')
    .replace(/Ã³/g, 'ó')
    .replace(/Ã´/g, 'ô')
    .replace(/Ãµ/g, 'õ')
    .replace(/Ãº/g, 'ú')
    .replace(/Ã¼/g, 'ü')
    .replace(/Ã/g, 'Á')
    .replace(/Ã‰/g, 'É')
    .replace(/Ã“/g, 'Ó')
    .replace(/ÃŠ/g, 'Ê')
    .replace(/Ã‡/g, 'Ç');
}

function parseRSSDate(dateStr: string): Date {
  try {
    return new Date(dateStr);
  } catch {
    return new Date();
  }
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMins < 60) {
    return `${diffMins}min atrás`;
  } else if (diffHours < 24) {
    return `${diffHours}h atrás`;
  } else {
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
}

function extractTextContent(node: Element | null): string {
  if (!node) return '';
  
  // Handle CDATA
  const text = node.textContent || '';
  return fixMojibake(text.replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1').trim());
}

export async function fetchRSSFeed(source: NewsSource): Promise<NewsItem[]> {
  try {
    const response = await fetch(`${CORS_PROXY}${encodeURIComponent(source.url)}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch RSS: ${response.status}`);
    }

    const buffer = await response.arrayBuffer();
    const text = decodeResponseText(buffer);
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, 'text/xml');

    // Check for parsing errors
    const parseError = doc.querySelector('parsererror');
    if (parseError) {
      throw new Error('Invalid RSS XML');
    }

    const items: NewsItem[] = [];
    
    // Try RSS 2.0 format first
    let itemNodes = doc.querySelectorAll('item');
    
    // If no items, try Atom format
    if (itemNodes.length === 0) {
      itemNodes = doc.querySelectorAll('entry');
    }

    itemNodes.forEach((item, index) => {
      if (index >= 10) return; // Limit to 10 items per source

      const title = extractTextContent(item.querySelector('title'));
      const link = item.querySelector('link')?.textContent || 
                   item.querySelector('link')?.getAttribute('href') || '';
      const pubDate = item.querySelector('pubDate')?.textContent ||
                      item.querySelector('published')?.textContent ||
                      item.querySelector('updated')?.textContent || '';

      if (title && link) {
        const date = parseRSSDate(pubDate);
        items.push({
          id: `${source.id}-${index}-${Date.now()}`,
          title: title.slice(0, 150), // Limit title length
          source: source.name,
          url: link.trim(),
          publishedAt: formatTimeAgo(date),
        });
      }
    });

    return items;
  } catch (error) {
    console.error(`Error fetching RSS from ${source.name}:`, error);
    return [];
  }
}

export async function fetchMultipleFeeds(sources: NewsSource[]): Promise<NewsItem[]> {
  const enabledSources = sources.filter(s => s.enabled);
  
  if (enabledSources.length === 0) {
    return [];
  }

  const results = await Promise.allSettled(
    enabledSources.map(source => fetchRSSFeed(source))
  );

  const allNews: NewsItem[] = [];
  
  results.forEach((result) => {
    if (result.status === 'fulfilled') {
      allNews.push(...result.value);
    }
  });

  // Sort by most recent and limit
  return allNews.slice(0, 10);
}
