import { useState } from "react";
import { format, parseISO, differenceInDays, addDays, startOfDay } from "date-fns";
import { it } from "date-fns/locale";
import { MoreVertical, Plus, Trash2, Edit, Mail, Phone, X } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

const TIMELINE_DAYS = 30;

export default function ClientCard({ client, onEdit, onDelete, onAddDeadline, onDeleteDeadline }) {
  const [hoveredDeadline, setHoveredDeadline] = useState(null);
  
  // Timeline range: today to +30 days
  const today = startOfDay(new Date());
  const endDate = addDays(today, TIMELINE_DAYS);
  
  // Sort deadlines by date
  const sortedDeadlines = [...(client.deadlines || [])].sort((a, b) => 
    new Date(a.date) - new Date(b.date)
  );

  // Filter deadlines within the 30-day window (or show all for visibility)
  const visibleDeadlines = sortedDeadlines;

  // Calculate position on timeline based on 30-day fixed window
  const getDeadlinePosition = (deadline) => {
    const deadlineDate = startOfDay(parseISO(deadline.date));
    const daysFromToday = differenceInDays(deadlineDate, today);
    
    // Position from 5% to 95% of timeline width
    const position = (daysFromToday / TIMELINE_DAYS) * 90 + 5;
    
    // Clamp between 2% and 98% to keep nodes visible even if outside range
    return Math.max(2, Math.min(98, position));
  };

  const isOverdue = (dateStr) => {
    return startOfDay(parseISO(dateStr)) < today;
  };
  
  const isOutsideRange = (dateStr) => {
    const deadlineDate = startOfDay(parseISO(dateStr));
    return deadlineDate > endDate;
  };

  // Generate week markers for the timeline
  const weekMarkers = [0, 7, 14, 21, 28].map(days => ({
    date: addDays(today, days),
    position: (days / TIMELINE_DAYS) * 90 + 5
  }));

  return (
    <div 
      className="client-card bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden"
      data-testid={`client-card-${client.id}`}
    >
      {/* Client Header - Compact */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
        <div className="flex items-center gap-3">
          {/* Color indicator */}
          <div 
            className="w-2 h-8 rounded-full"
            style={{ backgroundColor: client.color }}
          />
          <div className="flex items-center gap-4">
            <h3 
              className="text-sm font-semibold text-slate-900"
              style={{ fontFamily: 'Outfit, sans-serif' }}
              data-testid={`client-name-${client.id}`}
            >
              {client.name}
            </h3>
            <div className="flex items-center gap-3">
              {client.email && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Mail className="w-3 h-3" />
                  {client.email}
                </span>
              )}
              {client.phone && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <Phone className="w-3 h-3" />
                  {client.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onAddDeadline}
            className="text-slate-500 hover:text-slate-900 h-7 px-2 text-xs"
            data-testid={`add-deadline-btn-${client.id}`}
          >
            <Plus className="w-3 h-3 mr-1" />
            Scadenza
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="text-slate-400 hover:text-slate-600 h-7 w-7"
                data-testid={`client-menu-${client.id}`}
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit} data-testid={`edit-client-${client.id}`}>
                <Edit className="w-4 h-4 mr-2" />
                Modifica
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={onDelete} 
                className="text-red-600 focus:text-red-600"
                data-testid={`delete-client-${client.id}`}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Elimina
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Timeline - Compact 30 day window */}
      <div className="relative h-16 bg-slate-50/30">
        <div className="relative h-full px-6">
          {/* Week markers - smaller */}
          {weekMarkers.map((marker, idx) => (
            <div 
              key={idx}
              className="absolute top-1 text-[9px] text-slate-300 -translate-x-1/2"
              style={{ left: `${marker.position}%` }}
            >
              {idx === 0 ? 'Oggi' : format(marker.date, "d/M", { locale: it })}
            </div>
          ))}
          
          {/* Timeline rail */}
          <div 
            className="absolute top-1/2 left-6 right-6 h-0.5 -translate-y-1/2 rounded-full"
            style={{ backgroundColor: `${client.color}30` }}
          />
          
          {/* Today marker */}
          <div 
            className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-slate-700 rounded-full z-20"
            style={{ left: '5%', transform: 'translateX(-50%) translateY(-50%)' }}
          />

          {/* Empty state */}
          {visibleDeadlines.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] text-slate-300">Nessuna scadenza</span>
            </div>
          )}

          {/* Deadline nodes */}
          <TooltipProvider delayDuration={0}>
            {visibleDeadlines.map((deadline, index) => {
              const position = getDeadlinePosition(deadline);
              const overdue = isOverdue(deadline.date);
              const outsideRange = isOutsideRange(deadline.date);
              
              return (
                <div
                  key={deadline.id}
                  className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center group"
                  style={{ 
                    left: `${position}%`,
                    transform: 'translateX(-50%) translateY(-50%)',
                    opacity: outsideRange ? 0.4 : 1
                  }}
                  onMouseEnter={() => setHoveredDeadline(deadline.id)}
                  onMouseLeave={() => setHoveredDeadline(null)}
                  data-testid={`deadline-${deadline.id}`}
                >
                  {/* Node */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div
                        className={`relative w-3 h-3 rounded-full border-[1.5px] border-white shadow-sm cursor-pointer transition-transform duration-200 hover:scale-150 ${overdue ? 'ring-1 ring-red-300 ring-offset-1' : ''}`}
                        style={{ backgroundColor: overdue ? '#ef4444' : client.color }}
                      >
                        {hoveredDeadline === deadline.id && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteDeadline(deadline.id);
                            }}
                            className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                            data-testid={`delete-deadline-${deadline.id}`}
                          >
                            <X className="w-2 h-2" />
                          </button>
                        )}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent 
                      side="bottom" 
                      className="bg-slate-900 text-white border-0 px-2 py-1.5 text-xs"
                    >
                      <p className="font-medium">{deadline.title}</p>
                      <p className="text-[10px] text-slate-300 mt-0.5">
                        {format(parseISO(deadline.date), "d MMM yyyy", { locale: it })}
                      </p>
                      {overdue && <p className="text-[10px] text-red-400">Scaduto</p>}
                      {outsideRange && !overdue && <p className="text-[10px] text-amber-400">Oltre 30gg</p>}
                    </TooltipContent>
                  </Tooltip>
                </div>
              );
            })}
          </TooltipProvider>
        </div>
      </div>

      {/* Footer - minimal */}
      {visibleDeadlines.length > 0 && (
        <div className="px-4 py-1 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
          <span className="text-[10px] text-slate-400">
            {visibleDeadlines.length} scadenz{visibleDeadlines.length === 1 ? 'a' : 'e'}
          </span>
          <span className="text-[10px] text-slate-300">30 giorni</span>
        </div>
      )}
    </div>
  );
}
