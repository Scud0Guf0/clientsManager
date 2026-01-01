import { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Users, CalendarDays } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";
import ClientCard from "./ClientCard";
import AddClientDialog from "./AddClientDialog";
import AddDeadlineDialog from "./AddDeadlineDialog";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard() {
  const [clients, setClients] = useState([]);
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addClientOpen, setAddClientOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [addDeadlineOpen, setAddDeadlineOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState(null);

  const fetchClients = async () => {
    try {
      const response = await axios.get(`${API}/clients`);
      setClients(response.data);
    } catch (error) {
      console.error("Error fetching clients:", error);
      toast.error("Errore nel caricamento dei clienti");
    } finally {
      setLoading(false);
    }
  };

  const fetchColors = async () => {
    try {
      const response = await axios.get(`${API}/colors`);
      setColors(response.data);
    } catch (error) {
      console.error("Error fetching colors:", error);
    }
  };

  useEffect(() => {
    fetchClients();
    fetchColors();
  }, []);

  const handleAddClient = async (clientData) => {
    try {
      await axios.post(`${API}/clients`, clientData);
      toast.success("Cliente aggiunto con successo");
      fetchClients();
      setAddClientOpen(false);
    } catch (error) {
      console.error("Error adding client:", error);
      toast.error("Errore nell'aggiunta del cliente");
    }
  };

  const handleUpdateClient = async (clientData) => {
    try {
      await axios.put(`${API}/clients/${editingClient.id}`, clientData);
      toast.success("Cliente aggiornato con successo");
      fetchClients();
      setEditingClient(null);
    } catch (error) {
      console.error("Error updating client:", error);
      toast.error("Errore nell'aggiornamento del cliente");
    }
  };

  const handleDeleteClient = async (clientId) => {
    try {
      await axios.delete(`${API}/clients/${clientId}`);
      toast.success("Cliente eliminato");
      fetchClients();
    } catch (error) {
      console.error("Error deleting client:", error);
      toast.error("Errore nell'eliminazione del cliente");
    }
  };

  const handleAddDeadline = async (deadlineData) => {
    try {
      await axios.post(`${API}/clients/${selectedClientId}/deadlines`, deadlineData);
      toast.success("Scadenza aggiunta");
      fetchClients();
      setAddDeadlineOpen(false);
      setSelectedClientId(null);
    } catch (error) {
      console.error("Error adding deadline:", error);
      toast.error("Errore nell'aggiunta della scadenza");
    }
  };

  const handleDeleteDeadline = async (clientId, deadlineId) => {
    try {
      await axios.delete(`${API}/clients/${clientId}/deadlines/${deadlineId}`);
      toast.success("Scadenza eliminata");
      fetchClients();
    } catch (error) {
      console.error("Error deleting deadline:", error);
      toast.error("Errore nell'eliminazione della scadenza");
    }
  };

  const openAddDeadline = (clientId) => {
    setSelectedClientId(clientId);
    setAddDeadlineOpen(true);
  };

  const totalDeadlines = clients.reduce((acc, client) => acc + (client.deadlines?.length || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse text-slate-400 font-medium">Caricamento...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50" data-testid="dashboard">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>
                Task Manager
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Gestisci le scadenze dei tuoi clienti
              </p>
            </div>
            <Button 
              onClick={() => setAddClientOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2 rounded-full transition-all duration-200 hover:scale-105"
              data-testid="add-client-btn"
            >
              <Plus className="w-4 h-4 mr-2" />
              Nuovo Cliente
            </Button>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-6">
        <div className="flex gap-6">
          <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-slate-200 shadow-sm">
            <Users className="w-5 h-5 text-cyan-500" />
            <div>
              <p className="text-xs text-slate-500">Clienti</p>
              <p className="text-lg font-semibold text-slate-900" data-testid="clients-count">{clients.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-slate-200 shadow-sm">
            <CalendarDays className="w-5 h-5 text-pink-500" />
            <div>
              <p className="text-xs text-slate-500">Scadenze</p>
              <p className="text-lg font-semibold text-slate-900" data-testid="deadlines-count">{totalDeadlines}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 pb-12">
        {clients.length === 0 ? (
          /* Empty State */
          <div className="relative rounded-2xl border-2 border-dashed border-slate-300 bg-white overflow-hidden" data-testid="empty-state">
            <div className="absolute inset-0 empty-state-bg"></div>
            <div className="relative z-10 flex flex-col items-center justify-center py-24 px-6">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <Users className="w-10 h-10 text-slate-400" />
              </div>
              <h2 className="text-2xl font-semibold text-slate-800 mb-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
                Nessun cliente ancora
              </h2>
              <p className="text-slate-500 mb-8 text-center max-w-md">
                Inizia aggiungendo il tuo primo cliente per gestire le sue scadenze sulla timeline
              </p>
              <Button 
                onClick={() => setAddClientOpen(true)}
                size="lg"
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-full transition-all duration-200 hover:scale-105"
                data-testid="empty-add-client-btn"
              >
                <Plus className="w-5 h-5 mr-2" />
                Aggiungi il primo cliente
              </Button>
            </div>
          </div>
        ) : (
          /* Client List with Timelines - Compact */
          <div className="space-y-3" data-testid="clients-list">
            {clients.map((client, index) => (
              <div
                key={client.id}
                style={{ 
                  animationDelay: `${index * 100}ms`,
                  opacity: 0,
                  animation: `fadeSlideIn 0.4s ease-out ${index * 100}ms forwards`
                }}
              >
                <ClientCard
                  client={client}
                  onEdit={() => setEditingClient(client)}
                  onDelete={() => handleDeleteClient(client.id)}
                  onAddDeadline={() => openAddDeadline(client.id)}
                  onDeleteDeadline={(deadlineId) => handleDeleteDeadline(client.id, deadlineId)}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add Client Dialog */}
      <AddClientDialog
        open={addClientOpen}
        onOpenChange={setAddClientOpen}
        onSubmit={handleAddClient}
        colors={colors}
      />

      {/* Edit Client Dialog */}
      <AddClientDialog
        open={!!editingClient}
        onOpenChange={(open) => !open && setEditingClient(null)}
        onSubmit={handleUpdateClient}
        colors={colors}
        initialData={editingClient}
        isEdit
      />

      {/* Add Deadline Dialog */}
      <AddDeadlineDialog
        open={addDeadlineOpen}
        onOpenChange={setAddDeadlineOpen}
        onSubmit={handleAddDeadline}
      />

      <style>{`
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
