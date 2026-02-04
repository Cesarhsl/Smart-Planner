import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Send, 
  Calendar, 
  AlertTriangle, 
  Scissors, 
  Target,
  Bot,
  User,
  KeyRound,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useTasks } from '@/contexts/TaskContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { getTasksForDate, getPriorityLevel, getPriorityLabel } from '@/lib/taskUtils';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const QUICK_ACTIONS = [
  { id: 'organize-day', label: 'Organizar meu dia', icon: Calendar },
  { id: 'resolve-conflicts', label: 'Resolver conflitos', icon: AlertTriangle },
  { id: 'break-subtasks', label: 'Quebrar em subtarefas', icon: Scissors },
  { id: 'suggest-priority', label: 'Sugerir prioridade', icon: Target },
];

export default function AssistantPage() {
  const { tasks, settings } = useTasks();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const envOpenAiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined;
  const apiKey = settings.chatGptApiKey || envOpenAiKey;
  const hasApiKey = !!apiKey;
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayTasks = useMemo(() => getTasksForDate(tasks, today), [tasks, today]);
  const conflictTasks = useMemo(() => 
    tasks.filter(t => t.hasConflict && !t.conflictAck), 
    [tasks]
  );

  const getOutputTextFromResponse = (response: any): string | null => {
    if (!response || !Array.isArray(response.output)) return null;
    for (const item of response.output) {
      if (item?.type !== 'message' || !Array.isArray(item.content)) continue;
      for (const content of item.content) {
        if (content?.type === 'output_text' && typeof content.text === 'string') {
          return content.text;
        }
      }
    }
    return null;
  };

  const buildContextSummary = (): string => {
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.length - completed;
    const todayList = todayTasks
      .slice(0, 5)
      .map(t => `${t.title} (${t.startTime}-${t.endTime})`)
      .join('; ');
    const conflicts = conflictTasks.length;
    return `Resumo: ${pending} pendentes, ${completed} concluidas. Hoje: ${todayList || 'sem tarefas'}. Conflitos: ${conflicts}.`;
  };

  const fetchAssistantResponse = async (message: string): Promise<string> => {
    if (!apiKey) {
      return 'Configure sua API Key do ChatGPT nas configuracoes para respostas personalizadas.';
    }

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        max_output_tokens: 500,
        input: [
          {
            role: 'system',
            content: [
              {
                type: 'input_text',
                text: 'Voce e um assistente de produtividade. Seja direto, pratico e em portugues do Brasil.',
              },
            ],
          },
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: `${buildContextSummary()}\n\nPergunta: ${message}`,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const json = await response.json();
    const text = getOutputTextFromResponse(json);
    if (!text) {
      throw new Error('OpenAI response missing output text');
    }
    return text.trim();
  };

  const generateLocalResponse = (action: string): string => {
    switch (action) {
      case 'organize-day':
        if (todayTasks.length === 0) {
          return "Você não tem tarefas agendadas para hoje. Que tal adicionar algumas?";
        }
        const sortedTasks = [...todayTasks].sort((a, b) => b.priorityScore - a.priorityScore);
        let response = `📅 **Seu dia organizado:**\n\n`;
        sortedTasks.forEach((task, i) => {
          const priority = getPriorityLabel(getPriorityLevel(task.priorityScore));
          response += `${i + 1}. **${task.title}** (${task.startTime} - ${task.endTime})\n`;
          response += `   Prioridade: ${priority} | Score: ${task.priorityScore}\n\n`;
        });
        response += `\n💡 **Dica:** Comece pelas tarefas de maior prioridade e reserve blocos de tempo focado.`;
        return response;

      case 'resolve-conflicts':
        if (conflictTasks.length === 0) {
          return "✅ Ótimas notícias! Você não tem conflitos de horário pendentes.";
        }
        let conflictResponse = `⚠️ **Conflitos detectados:**\n\n`;
        conflictTasks.forEach(task => {
          conflictResponse += `- **${task.title}** (${task.date} ${task.startTime}-${task.endTime})\n`;
        });
        conflictResponse += `\n💡 **Sugestões:**\n`;
        conflictResponse += `1. Reagende uma das tarefas para outro horário\n`;
        conflictResponse += `2. Reduza a duração de uma das tarefas\n`;
        conflictResponse += `3. Se ambas são essenciais, marque como "ciente do conflito"`;
        return conflictResponse;

      case 'break-subtasks':
        return `🔧 **Dividir tarefas em subtarefas:**\n\nSelecione uma tarefa complexa e me diga qual é, que eu ajudo a dividir em passos menores e mais gerenciáveis.\n\n💡 **Dica:** Tarefas menores (15-30 min) são mais fáceis de completar e mantêm a motivação alta.`;

      case 'suggest-priority':
        if (tasks.length === 0) {
          return "Você ainda não tem tarefas. Adicione algumas e eu ajudo a priorizá-las!";
        }
        const topTasks = [...tasks]
          .filter(t => !t.completed)
          .sort((a, b) => b.priorityScore - a.priorityScore)
          .slice(0, 5);
        
        let priorityResponse = `🎯 **Tarefas mais prioritárias:**\n\n`;
        topTasks.forEach((task, i) => {
          const priority = getPriorityLabel(getPriorityLevel(task.priorityScore));
          priorityResponse += `${i + 1}. **${task.title}**\n`;
          priorityResponse += `   📊 Score: ${task.priorityScore} (${priority})\n`;
          priorityResponse += `   📅 ${format(new Date(task.date), "d 'de' MMM", { locale: ptBR })} às ${task.startTime}\n\n`;
        });
        return priorityResponse;

      default:
        return "Desculpe, não entendi. Tente uma das ações rápidas acima ou digite sua pergunta.";
    }
  };

  const handleQuickAction = (actionId: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: QUICK_ACTIONS.find(a => a.id === actionId)?.label || actionId,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    // Simulate processing
    setTimeout(() => {
      const response = generateLocalResponse(actionId);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 500);
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = hasApiKey
        ? await fetchAssistantResponse(userMessage.content)
        : 'Para respostas personalizadas, configure sua API Key do ChatGPT nas configuracoes. Por enquanto, experimente as acoes rapidas acima.';

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const message =
        error instanceof TypeError
          ? 'Nao foi possivel acessar a API (possivel bloqueio do navegador/CORS).'
          : 'Erro ao acessar a API do ChatGPT. Verifique sua chave e tente novamente.';
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: message,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Assistente</h1>
            <p className="text-muted-foreground text-sm">
              Seu ajudante pessoal de produtividade
            </p>
          </div>
        </div>

        {!hasApiKey && (
          <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg">
            <KeyRound className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Configure a API Key para respostas avançadas
            </span>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {QUICK_ACTIONS.map(action => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              onClick={() => handleQuickAction(action.id)}
              className="widget-card flex items-center gap-3 hover:border-primary/50 transition-colors text-left"
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm font-medium">{action.label}</span>
            </button>
          );
        })}
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-card rounded-xl border border-border overflow-hidden flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-lg mb-2">Olá! Como posso ajudar?</h3>
              <p className="text-muted-foreground max-w-md">
                Use as ações rápidas acima ou digite sua pergunta sobre suas tarefas e produtividade.
              </p>
            </div>
          ) : (
            messages.map(message => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3 animate-fade-in',
                  message.role === 'user' && 'flex-row-reverse'
                )}
              >
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                  message.role === 'user' ? 'bg-primary' : 'bg-muted'
                )}>
                  {message.role === 'user' ? (
                    <User className="w-4 h-4 text-primary-foreground" />
                  ) : (
                    <Bot className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
                <div className={cn(
                  'max-w-[80%] rounded-2xl px-4 py-3',
                  message.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                    : 'bg-muted rounded-tl-sm'
                )}>
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className={cn(
                    'text-[10px] mt-1',
                    message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                  )}>
                    {format(message.timestamp, 'HH:mm')}
                  </p>
                </div>
              </div>
            ))
          )}
          
          {isLoading && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <Bot className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-border">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Digite sua mensagem..."
              className="min-h-[44px] max-h-32 resize-none"
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <Button 
              onClick={handleSend} 
              disabled={!input.trim() || isLoading}
              className="flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
            <Info className="w-3 h-3" />
            O assistente usa apenas seus dados de tarefas, sem inventar compromissos.
          </p>
        </div>
      </div>
    </div>
  );
}
