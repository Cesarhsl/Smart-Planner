import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  KeyRound, 
  Newspaper, 
  Save, 
  Eye, 
  EyeOff,
  CheckCircle2,
  Info,
  Bell,
  BellOff,
  CloudSun
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTasks } from '@/contexts/TaskContext';
import { useNotifications } from '@/hooks/useNotifications';
import { NewsSourceManager } from '@/components/NewsSourceManager';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { settings, updateSettings } = useTasks();
  const { permission, isSupported, requestPermission } = useNotifications();
  
  const [apiKey, setApiKey] = useState(settings.chatGptApiKey || '');
  const [showApiKey, setShowApiKey] = useState(false);
  const [location, setLocation] = useState(settings.weatherLocation || 'São Paulo, SP');

  const notificationSettings = settings.notifications || {
    enabled: false,
    defaultMinutesBefore: 10,
    permission: 'default',
  };

  const handleSaveApiKey = () => {
    updateSettings({ chatGptApiKey: apiKey });
    toast.success('API Key salva com sucesso!');
  };

  const handleSaveLocation = () => {
    updateSettings({ weatherLocation: location });
    toast.success('Localização atualizada!');
  };


  const handleClearApiKey = () => {
    setApiKey('');
    updateSettings({ chatGptApiKey: undefined });
    toast.success('API Key removida');
  };


  const handleEnableNotifications = async () => {
    if (!isSupported) {
      toast.error('Seu navegador não suporta notificações');
      return;
    }

    if (permission === 'denied') {
      toast.error('Notificações bloqueadas. Habilite nas configurações do navegador.');
      return;
    }

    const result = await requestPermission();
    
    if (result === 'granted') {
      updateSettings({
        notifications: {
          ...notificationSettings,
          enabled: true,
          permission: 'granted',
        },
      });
      toast.success('Notificações ativadas!');
    } else if (result === 'denied') {
      updateSettings({
        notifications: {
          ...notificationSettings,
          enabled: false,
          permission: 'denied',
        },
      });
      toast.error('Permissão negada');
    }
  };

  const handleDisableNotifications = () => {
    updateSettings({
      notifications: {
        ...notificationSettings,
        enabled: false,
      },
    });
    toast.success('Notificações desativadas');
  };

  const handleChangeDefaultMinutes = (value: string) => {
    updateSettings({
      notifications: {
        ...notificationSettings,
        defaultMinutesBefore: parseInt(value),
      },
    });
  };

  return (
    <div className="p-6 lg:p-8 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
          <Settings className="w-5 h-5 text-muted-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Configurações</h1>
          <p className="text-muted-foreground text-sm">
            Personalize seu Smart Priority Planner
          </p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Notifications */}
        <section className="widget-card">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <h2 className="font-medium">Notificações</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Receba lembretes antes de suas tarefas
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {notificationSettings.enabled ? (
                  <Bell className="w-4 h-4 text-primary" />
                ) : (
                  <BellOff className="w-4 h-4 text-muted-foreground" />
                )}
                <span className="text-sm">
                  {notificationSettings.enabled ? 'Ativadas' : 'Desativadas'}
                </span>
              </div>
              
              {notificationSettings.enabled ? (
                <Button variant="outline" size="sm" onClick={handleDisableNotifications}>
                  Desativar
                </Button>
              ) : (
                <Button size="sm" onClick={handleEnableNotifications}>
                  Ativar
                </Button>
              )}
            </div>

            {!isSupported && (
              <p className="text-sm text-destructive">
                Seu navegador não suporta notificações push.
              </p>
            )}

            {permission === 'denied' && (
              <p className="text-sm text-destructive">
                Notificações bloqueadas. Habilite nas configurações do navegador.
              </p>
            )}

            {notificationSettings.enabled && (
              <div className="pt-3 border-t">
                <Label htmlFor="default-minutes">Avisar com antecedência (padrão)</Label>
                <Select
                  value={notificationSettings.defaultMinutesBefore.toString()}
                  onValueChange={handleChangeDefaultMinutes}
                >
                  <SelectTrigger className="w-full mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 minutos antes</SelectItem>
                    <SelectItem value="10">10 minutos antes</SelectItem>
                    <SelectItem value="15">15 minutos antes</SelectItem>
                    <SelectItem value="30">30 minutos antes</SelectItem>
                    <SelectItem value="60">1 hora antes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
              <Info className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                O sistema verifica tarefas próximas a cada 10 minutos. 
                As notificações funcionam mesmo com o navegador em segundo plano.
              </p>
            </div>
          </div>
        </section>

                {/* Weather Settings */}
        <section className="widget-card">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <CloudSun className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-medium">Previsão do Tempo</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Configure sua localização e use a API do ChatGPT
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Location */}
            <div>
              <Label htmlFor="location">Localização</Label>
              <div className="flex gap-2 mt-1.5">
                <Input
                  id="location"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Ex: São Paulo, SP"
                  className="flex-1"
                />
                <Button onClick={handleSaveLocation}>
                  <Save className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
              <Info className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                O clima usa a API do ChatGPT. Configure sua chave na seção "API Key do ChatGPT"
                ou via .env em VITE_OPENAI_API_KEY.
              </p>
            </div>
          </div>
        </section>

        {/* News Sources */}
        <section className="widget-card">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Newspaper className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-medium">Fontes de Notícias</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Gerencie os feeds RSS para o widget de notícias
              </p>
            </div>
          </div>

          <NewsSourceManager />
        </section>

        {/* ChatGPT API Key */}
        <section className="widget-card">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <KeyRound className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-medium">API Key do ChatGPT</h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Configure sua chave de API para usar o assistente avançado
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <Input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Button onClick={handleSaveApiKey} disabled={!apiKey} className="gap-2">
                <Save className="w-4 h-4" />
                Salvar
              </Button>
              {settings.chatGptApiKey && (
                <Button variant="outline" onClick={handleClearApiKey}>
                  Remover
                </Button>
              )}
              {settings.chatGptApiKey && (
                <span className="flex items-center gap-1 text-sm text-green-600 ml-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Configurada
                </span>
              )}
            </div>

            <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
              <Info className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                Sua API Key é armazenada apenas localmente no seu navegador. 
                Nunca a compartilhamos com terceiros. 
                Obtenha sua chave em{' '}
                <a 
                  href="https://platform.openai.com/api-keys" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  platform.openai.com
                </a>
              </p>
            </div>
          </div>
        </section>

        {/* Data Management */}
        <section className="widget-card border-destructive/20">
          <h2 className="font-medium mb-2">Gerenciamento de Dados</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Todos os seus dados são armazenados localmente no navegador.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => {
              const data = {
                tasks: localStorage.getItem('smart-priority-planner-tasks'),
                settings: localStorage.getItem('smart-priority-planner-settings'),
              };
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `smart-planner-backup-${new Date().toISOString().split('T')[0]}.json`;
              a.click();
              toast.success('Backup exportado!');
            }}>
              Exportar Dados
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => {
                if (confirm('Tem certeza que deseja apagar todos os dados? Esta ação não pode ser desfeita.')) {
                  localStorage.removeItem('smart-priority-planner-tasks');
                  localStorage.removeItem('smart-priority-planner-settings');
                  localStorage.removeItem('weather-cache');
                  localStorage.removeItem('news-cache');
                  localStorage.removeItem('notified-tasks');
                  window.location.reload();
                }
              }}
            >
              Limpar Tudo
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}

