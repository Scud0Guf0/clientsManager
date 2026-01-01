import { useState, useEffect } from "react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Calendar } from "./ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { cn } from "../lib/utils";

export default function AddDeadlineDialog({ open, onOpenChange, onSubmit }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(null);
  const [calendarOpen, setCalendarOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle("");
      setDate(null);
    }
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    
    onSubmit({
      title: title.trim(),
      date: format(date, "yyyy-MM-dd")
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="add-deadline-dialog">
        <DialogHeader>
          <DialogTitle style={{ fontFamily: 'Outfit, sans-serif' }}>
            Nuova Scadenza
          </DialogTitle>
          <DialogDescription>
            Aggiungi una scadenza alla timeline del cliente
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="deadline-title">Titolo *</Label>
              <Input
                id="deadline-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Es: Consegna progetto"
                className="mt-1.5"
                data-testid="deadline-title-input"
                required
              />
            </div>

            <div>
              <Label>Data *</Label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal mt-1.5",
                      !date && "text-muted-foreground"
                    )}
                    data-testid="deadline-date-picker"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? (
                      format(date, "PPP", { locale: it })
                    ) : (
                      <span>Seleziona una data</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(newDate) => {
                      setDate(newDate);
                      setCalendarOpen(false);
                    }}
                    initialFocus
                    locale={it}
                    data-testid="deadline-calendar"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="cancel-deadline-btn"
            >
              Annulla
            </Button>
            <Button 
              type="submit"
              className="bg-slate-900 hover:bg-slate-800"
              disabled={!title.trim() || !date}
              data-testid="save-deadline-btn"
            >
              Aggiungi Scadenza
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
