export type ViewType = 
  | 'dashboard' 
  | 'clients' 
  | 'dossiers' 
  | 'invoices' 
  | 'reminders' 
  | 'tasks' 
  | 'documents' 
  | 'finance' 
  | 'emergencies' 
  | 'settings';

export interface Client {
  id: string;
  name: string;
  type: 'pro' | 'particulier';
  email: string;
  phone: string;
  address: string;
  status: 'actif' | 'inactif';
  notes: string;
}

export interface Dossier {
  id: string;
  title: string;
  clientId: string;
  status: 'a_faire' | 'en_cours' | 'termine' | 'urgent';
  priority: 'basse' | 'moyenne' | 'haute' | 'critique';
  deadline: string;
  notes: string;
}

export interface Invoice {
  id: string;
  number: string;
  type: 'devis' | 'facture';
  clientId: string;
  amountHT: number;
  tvaRate: number;
  amountTTC: number;
  status: 'brouillon' | 'envoye' | 'paye' | 'en_retard';
  date: string;
}

export interface Task {
  id: string;
  title: string;
  status: 'a_faire' | 'termine';
  priority: 'basse' | 'moyenne' | 'haute';
  deadline: string;
}

export interface Document {
  id: string;
  name: string;
  category: string;
  clientId?: string;
  status: 'recu' | 'manquant' | 'valide';
  url?: string;
}

export interface Reminder {
  id: string;
  invoiceId: string;
  clientId: string;
  date: string;
  status: 'a_faire' | 'fait';
  template: string;
}

export interface AppSettings {
  companyName: string;
  contactEmail: string;
  contactPhone: string;
  defaultTva: number;
  monthlyGoal: number;
}

export interface AppData {
  clients: Client[];
  dossiers: Dossier[];
  invoices: Invoice[];
  tasks: Task[];
  documents: Document[];
  reminders: Reminder[];
  settings: AppSettings;
}
