import { AppData, AppSettings } from '../types';

const STORAGE_KEY = 'structura_data';

const DEFAULT_SETTINGS: AppSettings = {
  companyName: 'Ma Super Entreprise',
  contactEmail: 'contact@exemple.fr',
  contactPhone: '01 23 45 67 89',
  defaultTva: 20,
  monthlyGoal: 5000,
};

const SAMPLE_DATA: AppData = {
  clients: [
    {
      id: 'c1',
      name: 'Jean Dupont',
      type: 'particulier',
      email: 'jean.dupont@email.com',
      phone: '06 12 34 56 78',
      address: '12 rue de la Paix, 75001 Paris',
      status: 'actif',
      notes: 'Client fidèle.'
    },
    {
      id: 'c2',
      name: 'Tech Solutions SAS',
      type: 'pro',
      email: 'contact@techsolutions.fr',
      phone: '01 98 76 54 32',
      address: '45 Avenue Foch, 69006 Lyon',
      status: 'actif',
      notes: 'Gros projet en cours.'
    }
  ],
  dossiers: [
    {
      id: 'd1',
      title: 'Révision Annuelle',
      clientId: 'c1',
      status: 'urgent',
      priority: 'critique',
      deadline: '2026-05-10',
      notes: 'Documents manquants.'
    },
    {
      id: 'd2',
      title: 'Installation Réseau',
      clientId: 'c2',
      status: 'en_cours',
      priority: 'haute',
      deadline: '2026-05-20',
      notes: 'Attente matériel.'
    }
  ],
  invoices: [
    {
      id: 'i1',
      number: 'FAC-2026-001',
      type: 'facture',
      clientId: 'c1',
      amountHT: 1000,
      tvaRate: 20,
      amountTTC: 1200,
      status: 'paye',
      date: '2026-04-15'
    },
    {
      id: 'i2',
      number: 'FAC-2026-002',
      type: 'facture',
      clientId: 'c2',
      amountHT: 2500,
      tvaRate: 20,
      amountTTC: 3000,
      status: 'en_retard',
      date: '2026-04-01'
    }
  ],
  tasks: [
    {
      id: 't1',
      title: 'Appeler Expert Comptable',
      status: 'a_faire',
      priority: 'haute',
      deadline: '2026-05-05'
    }
  ],
  documents: [
    {
      id: 'doc1',
      name: 'Justificatif Domicile',
      category: 'Identité',
      clientId: 'c1',
      status: 'recu'
    }
  ],
  reminders: [
    {
      id: 'r1',
      invoiceId: 'i2',
      clientId: 'c2',
      date: '2026-05-03',
      status: 'a_faire',
      template: 'Bonjour, nous n\'avons pas encore reçu votre règlement pour la facture FAC-2026-002...'
    }
  ],
  settings: DEFAULT_SETTINGS,
};

export const loadAppData = (): AppData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    saveAppData(SAMPLE_DATA);
    return SAMPLE_DATA;
  }
  return JSON.parse(stored);
};

export const saveAppData = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};
