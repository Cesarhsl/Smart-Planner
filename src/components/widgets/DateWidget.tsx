import React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';

interface DateWidgetProps {
  date?: Date;
}

export function DateWidget({ date = new Date() }: DateWidgetProps) {
  const dayNumber = format(date, 'd');
  const monthName = format(date, 'MMMM', { locale: ptBR });
  const weekday = format(date, 'EEEE', { locale: ptBR });
  const year = format(date, 'yyyy');

  return (
    <div className="widget-card bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-primary-foreground/80 text-sm capitalize">{weekday}</p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-4xl sm:text-5xl font-light">{dayNumber}</span>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg capitalize">{monthName}</span>
              <span className="text-sm text-primary-foreground/70">{year}</span>
            </div>
          </div>
        </div>
        <CalendarDays className="w-7 h-7 sm:w-8 sm:h-8 text-primary-foreground/50" />
      </div>
    </div>
  );
}
