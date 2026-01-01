import { useState, useEffect } from "react";
import { Check } from "lucide-react";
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

export default function AddClientDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  colors = [],
  initialData = null,
  isEdit = false 
}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    color: "#06b6d4"
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        email: initialData.email || "",
        phone: initialData.phone || "",
        color: initialData.color || "#06b6d4"
      });
    } else {
      setFormData({
        name: "",
        email: "",
        phone: "",
        color: colors[0]?.value || "#06b6d4"
      });
    }
  }, [initialData, colors, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="add-client-dialog">
        <DialogHeader>
          <DialogTitle style={{ fontFamily: 'Outfit, sans-serif' }}>
            {isEdit ? "Modifica Cliente" : "Nuovo Cliente"}
          </DialogTitle>
          <DialogDescription>
            {isEdit 
              ? "Modifica i dati del cliente" 
              : "Inserisci i dati del nuovo cliente"}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Nome del cliente"
                className="mt-1.5"
                data-testid="client-name-input"
                required
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@esempio.com"
                className="mt-1.5"
                data-testid="client-email-input"
              />
            </div>

            <div>
              <Label htmlFor="phone">Telefono</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+39 123 456 7890"
                className="mt-1.5"
                data-testid="client-phone-input"
              />
            </div>

            <div>
              <Label>Colore Timeline</Label>
              <div className="flex gap-3 mt-2">
                {colors.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: color.value })}
                    className={`w-10 h-10 rounded-full transition-all duration-200 flex items-center justify-center ${
                      formData.color === color.value 
                        ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' 
                        : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                    data-testid={`color-${color.value}`}
                  >
                    {formData.color === color.value && (
                      <Check className="w-5 h-5 text-white drop-shadow-md" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="cancel-client-btn"
            >
              Annulla
            </Button>
            <Button 
              type="submit"
              className="bg-slate-900 hover:bg-slate-800"
              data-testid="save-client-btn"
            >
              {isEdit ? "Salva Modifiche" : "Aggiungi Cliente"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
