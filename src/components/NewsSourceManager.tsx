import React, { useState } from 'react';
import { Plus, Trash2, ExternalLink, Check, X, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { NewsSource, DEFAULT_NEWS_SOURCES } from '@/types/task';
import { useTasks } from '@/contexts/TaskContext';
import { toast } from 'sonner';

export function NewsSourceManager() {
  const { settings, updateSettings } = useTasks();
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const sources = settings.newsSources || DEFAULT_NEWS_SOURCES;

  const handleToggleSource = (sourceId: string) => {
    const updated = sources.map(s => 
      s.id === sourceId ? { ...s, enabled: !s.enabled } : s
    );
    updateSettings({ newsSources: updated });
  };

  const handleAddSource = () => {
    if (!newName.trim() || !newUrl.trim()) {
      toast.error('Nome e URL são obrigatórios');
      return;
    }

    // Basic URL validation
    try {
      new URL(newUrl);
    } catch {
      toast.error('URL inválida');
      return;
    }

    const newSource: NewsSource = {
      id: `custom-${Date.now()}`,
      name: newName.trim(),
      url: newUrl.trim(),
      enabled: true,
    };

    updateSettings({ newsSources: [...sources, newSource] });
    setNewName('');
    setNewUrl('');
    setIsAdding(false);
    toast.success('Fonte adicionada!');
  };

  const handleRemoveSource = (sourceId: string) => {
    // Don't allow removing default sources, just disable them
    const isDefault = DEFAULT_NEWS_SOURCES.some(s => s.id === sourceId);
    if (isDefault) {
      toast.error('Fontes padrão não podem ser removidas, apenas desativadas');
      return;
    }

    const updated = sources.filter(s => s.id !== sourceId);
    updateSettings({ newsSources: updated });
    toast.success('Fonte removida');
  };

  const handleResetToDefault = () => {
    updateSettings({ newsSources: DEFAULT_NEWS_SOURCES });
    toast.success('Fontes restauradas ao padrão');
  };

  return (
    <div className="space-y-4">
      {/* Source List */}
      <div className="space-y-2">
        {sources.map(source => (
          <div 
            key={source.id}
            className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg"
          >
            <GripVertical className="w-4 h-4 text-muted-foreground/50" />
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{source.name}</span>
                {!DEFAULT_NEWS_SOURCES.some(s => s.id === source.id) && (
                  <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                    Personalizada
                  </span>
                )}
              </div>
              <a 
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground hover:text-primary truncate flex items-center gap-1 max-w-[200px]"
              >
                {source.url.replace(/^https?:\/\//, '').slice(0, 30)}...
                <ExternalLink className="w-3 h-3 flex-shrink-0" />
              </a>
            </div>

            <Switch
              checked={source.enabled}
              onCheckedChange={() => handleToggleSource(source.id)}
            />

            {!DEFAULT_NEWS_SOURCES.some(s => s.id === source.id) && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => handleRemoveSource(source.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* Add New Source Form */}
      {isAdding ? (
        <div className="p-4 border border-dashed rounded-lg space-y-3">
          <div>
            <Label htmlFor="source-name">Nome da fonte</Label>
            <Input
              id="source-name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Ex: Tech News"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="source-url">URL do feed RSS</Label>
            <Input
              id="source-url"
              value={newUrl}
              onChange={e => setNewUrl(e.target.value)}
              placeholder="https://exemplo.com/rss.xml"
              className="mt-1"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleAddSource} size="sm" className="gap-1">
              <Check className="w-4 h-4" />
              Adicionar
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                setIsAdding(false);
                setNewName('');
                setNewUrl('');
              }}
              className="gap-1"
            >
              <X className="w-4 h-4" />
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setIsAdding(true)}
            className="gap-1"
          >
            <Plus className="w-4 h-4" />
            Adicionar fonte
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleResetToDefault}
          >
            Restaurar padrão
          </Button>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Adicione feeds RSS de seus sites de notícias favoritos. 
        A maioria dos sites de notícias oferece feeds RSS.
      </p>
    </div>
  );
}
