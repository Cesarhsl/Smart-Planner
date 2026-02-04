import React from 'react';
import { ExternalLink, Newspaper, RefreshCw, AlertCircle } from 'lucide-react';
import { useNews } from '@/hooks/useNews';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function NewsWidget() {
  const { news, isLoading, error, refetch } = useNews();

  if (isLoading) {
    return (
      <div className="widget-card">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Newspaper className="w-5 h-5 text-primary" />
          <h3 className="font-medium">Principais Notícias</h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="widget-card">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Newspaper className="w-5 h-5 text-primary" />
          <h3 className="font-medium">Principais Notícias</h3>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm">Erro ao carregar notícias</span>
          <Button variant="ghost" size="sm" onClick={refetch} className="sm:ml-auto">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  if (news.length === 0) {
    return (
      <div className="widget-card">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Newspaper className="w-5 h-5 text-primary" />
          <h3 className="font-medium">Principais Notícias</h3>
          <Button variant="ghost" size="icon" onClick={refetch} className="sm:ml-auto h-7 w-7">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Nenhuma notícia disponível. Verifique suas fontes nas configurações.
        </p>
      </div>
    );
  }

  return (
    <div className="widget-card group">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Newspaper className="w-5 h-5 text-primary" />
        <h3 className="font-medium">Principais Notícias</h3>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={refetch} 
          className="sm:ml-auto h-7 w-7 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-3">
        {news.slice(0, 5).map(item => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block group/item"
          >
            <p className="text-sm font-medium group-hover/item:text-primary transition-colors line-clamp-2">
              {item.title}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
              <span className="text-xs text-muted-foreground">{item.source}</span>
              <span className="text-xs text-muted-foreground">•</span>
              <span className="text-xs text-muted-foreground">{item.publishedAt}</span>
              <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover/item:opacity-100 transition-opacity hidden sm:inline" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
