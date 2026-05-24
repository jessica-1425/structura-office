import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FolderKanban, 
  FileText, 
  Bell, 
  CheckSquare, 
  FileSearch, 
  PieChart, 
  AlertTriangle, 
  Settings as SettingsIcon,
  Search,
  Plus,
  Menu,
  X,
  TrendingUp,
  Clock,
  ChevronRight,
  Download,
  Trash2,
  Edit2,
  Copy,
  Lightbulb
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ViewType, AppData, Client, Dossier, Invoice, Task, Reminder, AppSettings } from './types';
import { loadAppData, saveAppData } from './lib/storage';

// --- Global Stat Card ---
const StatCard: React.FC<{ 
  title: string, 
  value: string | number, 
  color: string, 
  icon: any
}> = ({ title, value, color, icon: Icon }) => (
  <div className="stat-box">
    <div className="stat-label">{title}</div>
    <div className="flex items-center justify-between">
      <div className="stat-value">{value}</div>
      <div className={`p-1.5 rounded-lg ${color} bg-opacity-10 text-${color.replace('bg-', '')}`}>
        <Icon className="w-4 h-4" />
      </div>
    </div>
  </div>
);

// --- Section Header ---
const SectionHeader = ({ title, description, onAction, actionLabel }: { 
  title: string, 
  description?: string, 
  onAction?: () => void, 
  actionLabel?: string 
}) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
    <div>
      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">Section</div>
      <h1 className="text-xl font-extrabold text-dark tracking-tight">{title}</h1>
      {description && <p className="text-slate-500 text-xs mt-1">{description}</p>}
    </div>
    {onAction && (
      <button onClick={onAction} className="btn-primary px-5">
        <Plus className="w-4 h-4" />
        {actionLabel || 'Ajouter'}
      </button>
    )}
  </div>
);

// --- Main App Component ---
export default function App() {
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [data, setData] = useState<AppData>(loadAppData());
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Save data on changes
  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // --- Helpers ---
  const updateData = (newData: Partial<AppData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  // --- Intelligent Assistant Logic ---
  const assistantSummary = useMemo(() => {
    const overdueInvoices = data.invoices.filter(i => i.status === 'en_retard');
    const urgentDossiers = data.dossiers.filter(d => d.status === 'urgent');
    const pendingReminders = data.reminders.filter(r => r.status === 'a_faire');
    
    return {
      urgencyCount: overdueInvoices.length + urgentDossiers.length,
      advice: urgentDossiers.length > 0 
        ? `Vous avez ${urgentDossiers.length} dossiers urgents à traiter en priorité.` 
        : overdueInvoices.length > 0 
          ? `Relancez les ${overdueInvoices.length} factures impayées pour sécuriser votre trésorerie.`
          : "Tout semble sous contrôle aujourd'hui !",
      priorityTask: data.tasks.find(t => t.status === 'a_faire' && t.priority === 'haute')?.title || "Aucune tâche critique."
    };
  }, [data]);

  // --- Views Map ---
  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'dossiers', label: 'Dossiers', icon: FolderKanban },
    { id: 'invoices', label: 'Devis & Factures', icon: FileText },
    { id: 'reminders', label: 'Relances', icon: Bell },
    { id: 'tasks', label: 'Tâches', icon: CheckSquare },
    { id: 'documents', label: 'Documents', icon: FileSearch },
    { id: 'finance', label: 'Finance', icon: PieChart },
    { id: 'emergencies', label: 'Urgences', icon: AlertTriangle, alert: assistantSummary.urgencyCount > 0 },
    { id: 'settings', label: 'Paramètres', icon: SettingsIcon },
  ];

  const renderCurrentView = () => {
    switch (activeView) {
      case 'dashboard': return <DashboardView data={data} assistant={assistantSummary} onSwitch={setActiveView} />;
      case 'clients': return <ClientsView data={data} updateData={updateData} />;
      case 'dossiers': return <DossiersView data={data} updateData={updateData} />;
      case 'invoices': return <InvoicesView data={data} updateData={updateData} />;
      case 'reminders': return <RemindersView data={data} updateData={updateData} />;
      case 'tasks': return <TasksView data={data} updateData={updateData} />;
      case 'documents': return <DocumentsView data={data} updateData={updateData} />;
      case 'finance': return <FinanceView data={data} />;
      case 'emergencies': return <EmergenciesView data={data} updateData={updateData} />;
      case 'settings': return <SettingsView data={data} updateData={updateData} />;
      default: return <DashboardView data={data} assistant={assistantSummary} onSwitch={setActiveView} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar Overlay for Mobile */}
      {!isSidebarOpen && (
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="fixed top-4 left-4 z-50 p-2 glass-card lg:hidden"
        >
          <Menu className="w-6 h-6 text-dark" />
        </button>
      )}

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 240 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="fixed inset-y-0 left-0 z-40 bg-dark text-white overflow-hidden flex flex-col lg:relative"
      >
        <div className="p-6 h-16 flex items-center justify-between border-b border-white/5 mb-4">
          <div className="text-xl font-extrabold tracking-tight">
            STRUCTURA<span className="text-primary">.</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 space-y-0.5 overflow-y-auto scrollbar-hide">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as ViewType)}
              className={`nav-item w-full ${activeView === item.id ? 'nav-item-active' : ''}`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-4 h-4" />
                <span className="font-semibold">{item.label}</span>
              </div>
              {item.alert && (
                <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded font-bold">
                  {assistantSummary.urgencyCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 bg-white/5 mt-auto">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs shadow-lg">
              {data.settings.companyName.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold truncate text-white uppercase tracking-wider">{data.settings.companyName}</p>
              <p className="text-[10px] text-slate-400 font-medium">Administrateur</p>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-bg-base overflow-y-auto max-h-screen">
        {/* Top Header */}
        <header className="h-16 border-b border-border-subtle bg-white flex items-center justify-between px-8 sticky top-0 z-30">
          <div className="max-w-md w-full relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Rechercher un client, une facture, un dossier..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-bg-muted rounded-lg border-none focus:ring-1 ring-primary transition-all text-xs"
            />
          </div>
          <div className="flex items-center gap-4">
            {assistantSummary.urgencyCount > 0 && (
              <div className="urgent-badge hidden sm:block">
                {assistantSummary.urgencyCount} ALERTES CRITIQUES
              </div>
            )}
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <button 
                className="relative p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                onClick={() => setActiveView('emergencies')}
              >
                <Bell className="w-5 h-5 text-slate-600" />
                {assistantSummary.urgencyCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {renderCurrentView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// --- Dashboard View ---
const DashboardView = ({ data, assistant, onSwitch }: { data: AppData, assistant: any, onSwitch: (v: ViewType) => void }) => {
  const stats = [
    { title: 'Clients Actifs', value: data.clients.length, color: 'bg-blue-500', icon: Users },
    { title: 'Dossiers en cours', value: data.dossiers.length, color: 'bg-purple-500', icon: FolderKanban },
    { title: 'Devis en attente', value: data.invoices.filter(i => i.type === 'devis' && i.status === 'envoye').length, color: 'bg-amber-500', icon: FileText },
    { title: 'CA Mensuel', value: `${data.invoices.filter(i => i.status === 'paye' && i.type === 'facture').reduce((acc, i) => acc + i.amountTTC, 0)} €`, color: 'bg-green-500', icon: TrendingUp },
  ];

  const monthlyRev = data.invoices
    .filter(i => i.status === 'paye' && i.type === 'facture')
    .reduce((acc, i) => acc + i.amountTTC, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Main Dashboard Area (2fr) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Urgences Section */}
          <div className="glass-card">
            <div className="flex justify-between items-end mb-6">
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Priorité Immédiate</div>
                <h2 className="text-lg font-extrabold">Urgences Administratives</h2>
              </div>
              <button onClick={() => onSwitch('dossiers')} className="btn-primary text-xs py-2 px-3">+ Nouveau Dossier</button>
            </div>
            <div className="overflow-x-auto -mx-5 text-[13px]">
              <table className="w-full">
                <thead className="table-header">
                  <tr>
                    <th className="px-5 py-3 text-left">Référence</th>
                    <th className="px-5 py-3 text-left">Client</th>
                    <th className="px-5 py-3 text-left">Problème</th>
                    <th className="px-5 py-3 text-left">Deadline</th>
                    <th className="px-5 py-3 text-left">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.dossiers.filter(d => d.status === 'urgent').map((dos) => (
                    <tr key={dos.id} className="table-row">
                      <td className="px-5 py-3 font-bold text-slate-800">#{dos.id.substring(0, 4)}</td>
                      <td className="px-5 py-3 text-slate-600">{data.clients.find(c => c.id === dos.clientId)?.name}</td>
                      <td className="px-5 py-3 font-medium text-slate-700">{dos.title}</td>
                      <td className="px-5 py-3 text-slate-500">{dos.deadline}</td>
                      <td className="px-5 py-3">
                        <span className="tag bg-orange-100 text-orange-700">Urgent</span>
                      </td>
                    </tr>
                  ))}
                  {data.invoices.filter(i => i.status === 'en_retard').map((inv) => (
                    <tr key={inv.id} className="table-row">
                      <td className="px-5 py-3 font-bold text-red-600">#{inv.number}</td>
                      <td className="px-5 py-3 text-slate-600">{data.clients.find(c => c.id === inv.clientId)?.name}</td>
                      <td className="px-5 py-3 font-medium text-slate-700">Facture Impayée</td>
                      <td className="px-5 py-3 text-red-500 font-bold">Retard</td>
                      <td className="px-5 py-3">
                        <span className="tag bg-red-100 text-red-700">Relance</span>
                      </td>
                    </tr>
                  ))}
                  {data.dossiers.filter(d => d.status === 'urgent').length === 0 && data.invoices.filter(i => i.status === 'en_retard').length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-400 italic">Aucune urgence détectée. Bravo !</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s, idx) => (
              <StatCard 
                key={idx} 
                title={s.title} 
                value={s.value} 
                color={s.color} 
                icon={s.icon} 
              />
            ))}
          </div>
        </div>

        {/* Sidebar Area (1fr) */}
        <div className="space-y-5">
          {/* Finance Section */}
          <div className="glass-card">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Santé Financière</div>
            <h2 className="text-lg font-extrabold mb-4">Objectif Octobre</h2>
            
            <div className="mb-4">
              <div className="flex justify-between items-center text-[12px] mb-1.5">
                <span className="text-slate-500">{Math.round((monthlyRev / data.settings.monthlyGoal) * 100)}% atteint</span>
                <span className="font-bold text-dark">{monthlyRev} € / {data.settings.monthlyGoal} €</span>
              </div>
              <div className="progress-container">
                <div className="progress-fill" style={{ width: `${Math.min((monthlyRev / data.settings.monthlyGoal) * 100, 100)}%` }}></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="stat-box p-3">
                <div className="stat-label">Payé</div>
                <div className="stat-value text-green-600 text-lg">{(monthlyRev / 1000).toFixed(1)}k €</div>
              </div>
              <div className="stat-box p-3">
                <div className="stat-label">En retard</div>
                <div className="stat-value text-red-500 text-lg">{(data.invoices.filter(i => i.status === 'en_retard').reduce((a, b) => a + b.amountTTC, 0) / 1000).toFixed(1)}k €</div>
              </div>
            </div>
          </div>

          {/* AI Assistant Section */}
          <div className="glass-card bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
            <div className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">Assistant Structura</div>
            <h2 className="text-lg font-extrabold text-blue-900 mb-4">Conseils du Jour</h2>
            
            <ul className="space-y-3 text-[13px] leading-snug">
              <li className="flex gap-2 text-blue-800">
                <span className="shrink-0">💡</span>
                <p><strong>Relance recommandée:</strong> {assistant.advice}</p>
              </li>
              <li className="flex gap-2 text-blue-800">
                <span className="shrink-0">⚠️</span>
                <p><strong>Alerte Cashflow:</strong> {data.invoices.filter(i => i.status === 'en_retard').length} factures impayées.</p>
              </li>
              <li className="flex gap-2 text-blue-800">
                <span className="shrink-0">✅</span>
                <p><strong>Optimisation:</strong> {assistant.priorityTask}</p>
              </li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

// --- Clients View ---
const ClientsView = ({ data, updateData }: { data: AppData, updateData: (d: Partial<AppData>) => void }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const handleDelete = (id: string) => {
    if (confirm('Supprimer ce client ?')) {
      updateData({ clients: data.clients.filter(c => c.id !== id) });
    }
  };

  const handleSave = (client: Client) => {
    if (editingClient) {
      updateData({ clients: data.clients.map(c => c.id === client.id ? client : c) });
    } else {
      updateData({ clients: [...data.clients, { ...client, id: Date.now().toString() }] });
    }
    setShowAdd(false);
    setEditingClient(null);
  };

  return (
    <div>
      <SectionHeader 
        title="Gestion Clients" 
        description="Gérez votre base de contacts professionnels et particuliers."
        onAction={() => setShowAdd(true)}
        actionLabel="Nouveau Client"
      />

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto -mx-5 text-[13px]">
          <table className="w-full">
            <thead className="table-header">
              <tr>
                <th className="px-5 py-3 text-left whitespace-nowrap">Nom</th>
                <th className="px-5 py-3 text-left whitespace-nowrap">Type</th>
                <th className="px-5 py-3 text-left whitespace-nowrap">Email</th>
                <th className="px-5 py-3 text-left whitespace-nowrap">Téléphone</th>
                <th className="px-5 py-3 text-left whitespace-nowrap">Statut</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.clients.map((client) => (
                <tr key={client.id} className="table-row">
                  <td className="px-5 py-4 font-bold text-dark">{client.name}</td>
                  <td className="px-5 py-4">
                    <span className={`tag ${client.type === 'pro' ? 'bg-indigo-100 text-indigo-700' : 'bg-green-100 text-green-700'}`}>
                      {client.type}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{client.email}</td>
                  <td className="px-5 py-4 text-slate-600">{client.phone}</td>
                  <td className="px-5 py-4">
                    <span className={`tag ${client.status === 'actif' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                      {client.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2">
                    <button onClick={() => { setEditingClient(client); setShowAdd(true); }} className="p-1 hover:text-primary transition-colors inline-block"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(client.id)} className="p-1 hover:text-red-500 transition-colors inline-block"><Trash2 className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Basic Modal for Adding Client */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8 shadow-2xl">
            <h2 className="text-xl font-bold mb-6">{editingClient ? 'Modifier Client' : 'Ajouter un Client'}</h2>
            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const clientData: Client = {
                id: editingClient?.id || '',
                name: formData.get('name') as string,
                type: formData.get('type') as 'pro' | 'particulier',
                email: formData.get('email') as string,
                phone: formData.get('phone') as string,
                address: formData.get('address') as string,
                status: formData.get('status') as 'actif' | 'inactif',
                notes: formData.get('notes') as string,
              };
              handleSave(clientData);
            }}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Nom / Entreprise</label>
                  <input name="name" defaultValue={editingClient?.name} required className="w-full p-2 border rounded-lg focus:ring-1 ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select name="type" defaultValue={editingClient?.type || 'pro'} className="w-full p-2 border rounded-lg">
                    <option value="pro">Pro</option>
                    <option value="particulier">Particulier</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Statut</label>
                  <select name="status" defaultValue={editingClient?.status || 'actif'} className="w-full p-2 border rounded-lg">
                    <option value="actif">Actif</option>
                    <option value="inactif">Inactif</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input name="email" defaultValue={editingClient?.email} type="email" required className="w-full p-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Téléphone</label>
                  <input name="phone" defaultValue={editingClient?.phone} className="w-full p-2 border rounded-lg" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Adresse</label>
                  <input name="address" defaultValue={editingClient?.address} className="w-full p-2 border rounded-lg" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Notes</label>
                  <textarea name="notes" defaultValue={editingClient?.notes} className="w-full p-2 border rounded-lg" rows={3}></textarea>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => { setShowAdd(false); setEditingClient(null); }} className="btn-secondary">Annuler</button>
                <button type="submit" className="btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Invoices View (Devis & Factures) ---
const InvoicesView = ({ data, updateData }: { data: AppData, updateData: (d: Partial<AppData>) => void }) => {
  const [showAdd, setShowAdd] = useState(false);

  const calculateTTC = (ht: number, tva: number) => {
    return ht * (1 + tva / 100);
  };

  const handleSave = (inv: Invoice) => {
    updateData({ invoices: [...data.invoices, { ...inv, id: Date.now().toString() }] });
    setShowAdd(false);
  };

  return (
    <div>
      <SectionHeader 
        title="Devis & Factures" 
        description="Gérez vos documents financiers et suivez les paiements."
        onAction={() => setShowAdd(true)}
        actionLabel="Créer un Document"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Encaissé" value={`${data.invoices.filter(i => i.status === 'paye').reduce((a, b) => a + b.amountTTC, 0)} €`} color="bg-green-500" icon={CheckSquare} />
        <StatCard title="En attente" value={`${data.invoices.filter(i => i.status === 'envoye').reduce((a, b) => a + b.amountTTC, 0)} €`} color="bg-blue-500" icon={Clock} />
        <StatCard title="En Retard" value={`${data.invoices.filter(i => i.status === 'en_retard').reduce((a, b) => a + b.amountTTC, 0)} €`} color="bg-red-500" icon={AlertTriangle} />
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto -mx-5 text-[13px]">
          <table className="w-full">
            <thead className="table-header">
              <tr>
                <th className="px-5 py-3 text-left">Type</th>
                <th className="px-5 py-3 text-left">Numéro</th>
                <th className="px-5 py-3 text-left">Client</th>
                <th className="px-5 py-3 text-left">Date</th>
                <th className="px-5 py-3 text-left">TTC</th>
                <th className="px-5 py-3 text-left">Statut</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.invoices.map((inv) => (
                <tr key={inv.id} className="table-row">
                  <td className="px-5 py-4">
                    <span className={`tag ${inv.type === 'facture' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{inv.type}</span>
                  </td>
                  <td className="px-5 py-4 font-bold">{inv.number}</td>
                  <td className="px-5 py-4 text-slate-600">{data.clients.find(c => c.id === inv.clientId)?.name}</td>
                  <td className="px-5 py-4 text-slate-500">{inv.date}</td>
                  <td className="px-5 py-4 font-bold text-dark">{inv.amountTTC.toFixed(2)} €</td>
                  <td className="px-5 py-4">
                    <span className={`tag ${
                      inv.status === 'paye' ? 'bg-green-100 text-green-700' : 
                      inv.status === 'en_retard' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                    }`}>{inv.status}</span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2">
                    <button className="p-1 hover:text-primary"><Download className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8 shadow-2xl">
            <h2 className="text-xl font-bold mb-6">Nouveau Document</h2>
            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const ht = Number(formData.get('amountHT'));
              const tva = Number(formData.get('tvaRate'));
              const inv: Invoice = {
                id: '',
                number: formData.get('number') as string,
                type: formData.get('type') as 'devis' | 'facture',
                clientId: formData.get('clientId') as string,
                amountHT: ht,
                tvaRate: tva,
                amountTTC: calculateTTC(ht, tva),
                status: 'brouillon',
                date: new Date().toISOString().split('T')[0],
              };
              handleSave(inv);
            }}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select name="type" className="w-full p-2 border rounded-lg">
                    <option value="facture">Facture</option>
                    <option value="devis">Devis</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Numéro</label>
                  <input name="number" placeholder="ex: FAC-2024-001" required className="w-full p-2 border rounded-lg" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Client</label>
                  <select name="clientId" className="w-full p-2 border rounded-lg" required>
                    {data.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Montant HT (€)</label>
                  <input name="amountHT" type="number" step="0.01" required className="w-full p-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">TVA (%)</label>
                  <input name="tvaRate" type="number" defaultValue={data.settings.defaultTva} required className="w-full p-2 border rounded-lg" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Annuler</button>
                <button type="submit" className="btn-primary">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Reminders View ---
const RemindersView = ({ data, updateData }: { data: AppData, updateData: (d: Partial<AppData>) => void }) => {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Message copié !');
  };

  const markDone = (id: string) => {
    updateData({ reminders: data.reminders.map(r => r.id === id ? { ...r, status: 'fait' } : r) });
  };

  return (
    <div>
      <SectionHeader title="Relances" description="Ne laissez plus vos factures impayées dormir dans un tiroir." />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {data.reminders.map((rem) => {
          const client = data.clients.find(c => c.id === rem.clientId);
          return (
            <div key={rem.id} className={`glass-card p-6 border-l-4 ${rem.status === 'a_faire' ? 'border-amber-500' : 'border-green-500 opacity-60'}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-extrabold text-dark tracking-tight">{client?.name}</h3>
                  <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">{rem.date}</p>
                </div>
                <span className={`tag ${rem.status === 'a_faire' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                  {rem.status === 'a_faire' ? 'À faire' : 'Terminé'}
                </span>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg mb-6 max-h-32 overflow-y-auto text-sm italic text-gray-600 border border-gray-100">
                "{rem.template}"
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleCopy(rem.template)} className="flex-1 btn-secondary text-sm">
                  <Copy className="w-4 h-4" />
                  Copier le message
                </button>
                {rem.status === 'a_faire' && (
                  <button onClick={() => markDone(rem.id)} className="flex-1 btn-primary text-sm bg-green-600 hover:bg-green-700">
                    <CheckSquare className="w-4 h-4" />
                    Marquer Fait
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {data.reminders.length === 0 && (
          <div className="col-span-full p-20 text-center glass-card">
            <Bell className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium italic">Aucune relance en attente.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Tasks View ---
const TasksView = ({ data, updateData }: { data: AppData, updateData: (d: Partial<AppData>) => void }) => {
  const [newTask, setNewTask] = useState('');

  const addTask = () => {
    if (!newTask.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTask,
      status: 'a_faire',
      priority: 'moyenne',
      deadline: new Date().toISOString().split('T')[0]
    };
    updateData({ tasks: [...data.tasks, task] });
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    updateData({ tasks: data.tasks.map(t => t.id === id ? { ...t, status: t.status === 'a_faire' ? 'termine' : 'a_faire' } : t) });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <SectionHeader title="Mes Tâches" description="Listez vos missions du jour et futures échéances." />
      
      <div className="glass-card p-6 mb-8">
        <div className="flex gap-3">
          <input 
            type="text" 
            placeholder="Ajouter une tâche rapide..." 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTask()}
            className="flex-1 p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 ring-primary transition-all"
          />
          <button onClick={addTask} className="btn-primary">
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {data.tasks.map(task => (
          <div key={task.id} className="glass-card p-4 flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => toggleTask(task.id)}
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                  task.status === 'termine' ? 'bg-primary border-primary' : 'border-gray-200 hover:border-primary'
                }`}
              >
                {task.status === 'termine' && <CheckSquare className="w-4 h-4 text-white" />}
              </button>
              <div className={task.status === 'termine' ? 'line-through text-gray-400' : 'text-dark font-medium'}>
                {task.title}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                task.priority === 'haute' ? 'bg-red-100 text-red-700' : 
                task.priority === 'moyenne' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
              }`}>
                {task.priority}
              </span>
              <button onClick={() => updateData({ tasks: data.tasks.filter(t => t.id !== task.id) })} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Documents View ---
const DocumentsView = ({ data, updateData }: { data: AppData, updateData: (d: Partial<AppData>) => void }) => {
  return (
    <div>
      <SectionHeader title="Documents" description="Centralisez vos pièces justificatives." onAction={() => alert('Fonctionnalité en cours de déploiement')} actionLabel="Télécharger" />
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {data.documents.map(doc => (
          <div key={doc.id} className="glass-card p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mb-4 text-gray-400">
              <FileText className="w-10 h-10" />
            </div>
            <h4 className="font-bold text-dark text-sm mb-1 truncate w-full">{doc.name}</h4>
            <p className="text-xs text-gray-500 mb-4">{doc.category}</p>
            <span className={`status-badge ${doc.status === 'recu' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
              {doc.status}
            </span>
          </div>
        ))}
        <button onClick={() => alert('Simuler un dépôt de fichier')} className="glass-card p-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 text-gray-400 hover:border-primary hover:text-primary transition-all">
          <Plus className="w-10 h-10 mb-2" />
          <span className="font-medium text-sm">Déposer un fichier</span>
        </button>
      </div>
    </div>
  );
};

// --- Finance View ---
const FinanceView = ({ data }: { data: AppData }) => {
  const totalCA = data.invoices.filter(i => i.type === 'facture' && i.status === 'paye').reduce((a, b) => a + b.amountTTC, 0);
  const pendingCA = data.invoices.filter(i => i.type === 'facture' && i.status === 'envoye').reduce((a, b) => a + b.amountTTC, 0);
  const overdueCA = data.invoices.filter(i => i.type === 'facture' && i.status === 'en_retard').reduce((a, b) => a + b.amountTTC, 0);

  return (
    <div className="space-y-8">
      <SectionHeader title="Suivi Financier" description="Analysez votre chiffre d'affaires et vos objectifs." />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="CA Encaissé" value={`${totalCA.toFixed(2)} €`} color="bg-green-500" icon={TrendingUp} />
        <StatCard title="En attente" value={`${pendingCA.toFixed(2)} €`} color="bg-blue-500" icon={Clock} />
        <StatCard title="Impayés" value={`${overdueCA.toFixed(2)} €`} color="bg-red-500" icon={AlertTriangle} />
      </div>

      <div className="glass-card p-8 bg-gradient-to-br from-white to-gray-50">
        <h3 className="text-lg font-extrabold mb-8 tracking-tight">Performance Mensuelle</h3>
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2 text-xs font-semibold">
              <span className="text-slate-500 font-medium">Objectif : {data.settings.monthlyGoal} €</span>
              <span className="text-dark">{Math.round((totalCA / data.settings.monthlyGoal) * 100)}% atteint</span>
            </div>
            <div className="progress-container h-3">
              <div 
                className="progress-fill" 
                style={{ width: `${Math.min((totalCA / data.settings.monthlyGoal) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-center gap-4 text-blue-900 shadow-sm">
            <Lightbulb className="w-6 h-6 text-blue-500 shrink-0" />
            <p className="text-sm font-medium">
              Conseil : Vous avez encore <strong>{overdueCA.toFixed(2)} €</strong> d'impayés. Relancez vos clients pour atteindre votre objectif !
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Dossiers View ---
const DossiersView = ({ data, updateData }: { data: AppData, updateData: (d: Partial<AppData>) => void }) => {
  const [showAdd, setShowAdd] = useState(false);

  const handleSave = (d: Dossier) => {
    updateData({ dossiers: [...data.dossiers, { ...d, id: Date.now().toString() }] });
    setShowAdd(false);
  };

  return (
    <div>
      <SectionHeader title="Dossiers Administratifs" description="Suivez l'avancement de vos projets et démarches." onAction={() => setShowAdd(true)} actionLabel="Nouveau Dossier" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.dossiers.map(dos => (
          <div key={dos.id} className="glass-card hover:translate-y-[-2px] hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
              <span className={`tag ${
                dos.priority === 'critique' ? 'bg-red-500 text-white' : 
                dos.priority === 'haute' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-700'
              }`}>
                {dos.priority}
              </span>
              <span className={`tag ${
                dos.status === 'urgent' ? 'bg-red-100 text-red-700' : 
                dos.status === 'en_cours' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
              }`}>{dos.status.replace('_', ' ')}</span>
            </div>
            <h3 className="text-base font-extrabold text-dark mb-1 tracking-tight">{dos.title}</h3>
            <div className="text-xs text-slate-500 mb-6 flex items-center gap-2">
              <Users className="w-3.5 h-3.5" />
              {data.clients.find(c => c.id === dos.clientId)?.name}
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                <Clock className="w-3.5 h-3.5" />
                Limite : {dos.deadline}
              </div>
              <button className="text-primary hover:bg-blue-50 p-1.5 rounded-lg transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-8 shadow-2xl">
            <h2 className="text-xl font-bold mb-6">Nouveau Dossier</h2>
            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const dos: Dossier = {
                id: '',
                title: formData.get('title') as string,
                clientId: formData.get('clientId') as string,
                status: formData.get('status') as any,
                priority: formData.get('priority') as any,
                deadline: formData.get('deadline') as string,
                notes: formData.get('notes') as string,
              };
              handleSave(dos);
            }}>
              <div>
                <label className="block text-sm font-medium mb-1">Titre du dossier</label>
                <input name="title" required className="w-full p-2 border rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Client</label>
                  <select name="clientId" className="w-full p-2 border rounded-lg" required>
                    {data.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Priorité</label>
                  <select name="priority" className="w-full p-2 border rounded-lg">
                    <option value="moyenne">Moyenne</option>
                    <option value="haute">Haute</option>
                    <option value="critique">Critique</option>
                    <option value="basse">Basse</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Statut</label>
                  <select name="status" className="w-full p-2 border rounded-lg">
                    <option value="a_faire">À faire</option>
                    <option value="en_cours">En cours</option>
                    <option value="urgent">Urgent</option>
                    <option value="termine">Terminé</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Date Limite</label>
                  <input name="deadline" type="date" required className="w-full p-2 border rounded-lg" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Annuler</button>
                <button type="submit" className="btn-primary">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Settings View ---
const SettingsView = ({ data, updateData }: { data: AppData, updateData: (d: Partial<AppData>) => void }) => {
  return (
    <div className="max-w-2xl mx-auto">
      <SectionHeader title="Paramètres" description="Configurez les informations de votre entreprise." />
      <div className="glass-card p-8">
        <form className="space-y-6" onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          const newSettings: AppSettings = {
            companyName: formData.get('companyName') as string,
            contactEmail: formData.get('contactEmail') as string,
            contactPhone: formData.get('contactPhone') as string,
            defaultTva: Number(formData.get('defaultTva')),
            monthlyGoal: Number(formData.get('monthlyGoal')),
          };
          updateData({ settings: newSettings });
          alert('Paramètres enregistrés !');
        }}>
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'entreprise</label>
              <input name="companyName" defaultValue={data.settings.companyName} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 ring-primary transition-all" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email de contact</label>
                <input name="contactEmail" defaultValue={data.settings.contactEmail} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 ring-primary transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <input name="contactPhone" defaultValue={data.settings.contactPhone} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 ring-primary transition-all" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">TVA par défaut (%)</label>
                <input name="defaultTva" type="number" defaultValue={data.settings.defaultTva} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 ring-primary transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Objectif Mensuel (€)</label>
                <input name="monthlyGoal" type="number" defaultValue={data.settings.monthlyGoal} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 ring-primary transition-all" />
              </div>
            </div>
          </div>
          <div className="pt-4 flex flex-col gap-4">
            <button type="submit" className="w-full btn-primary justify-center py-3">Enregistrer les modifications</button>
            <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-500">
               Stockage : LocalStorage Navigateur. Les données sont sauvegardées uniquement sur cet appareil.
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Emergencies View ---
const EmergenciesView = ({ data, updateData }: { data: AppData, updateData: (d: Partial<AppData>) => void }) => {
  const emergencies = [
    ...data.dossiers.filter(d => d.status === 'urgent').map(d => ({ ...d, type: 'DOSS. BLOQUÉ', color: 'red', icon: AlertTriangle })),
    ...data.invoices.filter(i => i.status === 'en_retard').map(i => ({ ...i, title: `Facture ${i.number} Impayée`, type: 'IMPAYÉ CRITIQUE', color: 'orange', icon: FileText }))
  ];

  return (
    <div className="space-y-6">
      <SectionHeader title="Urgences Administratives" description="Les dossiers et factures qui requièrent une action immédiate." />
      
      {emergencies.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {emergencies.map((em: any, idx) => (
            <div key={idx} className={`glass-card p-4 flex items-center justify-between border-l-4 ${em.color === 'red' ? 'border-red-500 bg-red-50/30' : 'border-amber-500 bg-amber-50/30'}`}>
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-xl ${em.color === 'red' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                  <em.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${em.color === 'red' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                      {em.type}
                    </span>
                    <h3 className="font-extrabold text-dark text-base tracking-tight">{em.title}</h3>
                  </div>
                  <div className="flex gap-4">
                    <span className="text-[11px] font-bold text-slate-400">CLIENT : {data.clients.find(c => c.id === em.clientId)?.name}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => alert('Ouverture du dossier critique...')} className={`btn-primary ${em.color === 'red' ? 'bg-red-600' : 'bg-amber-600'} border-none shadow-none text-xs px-4 py-2`}>
                Intervenir
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-16 text-center glass-card bg-emerald-50 border-emerald-100">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckSquare className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-extrabold text-emerald-900 mb-1">Aucune urgence !</h2>
          <p className="text-emerald-700 text-sm">Votre administratif est parfaitement sous contrôle.</p>
        </div>
      )}

      <div className="glass-card bg-dark text-white p-6 border-0 overflow-hidden relative">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-white" />
            </div>
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400">Analyse de Rentabilité</h3>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
            L'assistant a identifié que le principal goulot d'étranglement est 
            <strong className="text-white"> la relance des factures impayées</strong>. 
            En intervenant maintenant, vous pourriez débloquer 
            <strong className="text-primary text-lg ml-1"> {data.invoices.filter(i => i.status === 'en_retard').reduce((a, b) => a + b.amountTTC, 0).toFixed(2)} €</strong> 
            de trésorerie immédiatement.
          </p>
        </div>
        <TrendingUp className="absolute -bottom-10 -right-10 w-48 h-48 text-primary opacity-5 rotate-12" />
      </div>
    </div>
  );
};
