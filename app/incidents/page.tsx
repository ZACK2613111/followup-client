'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, Plus, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const API_BASE = 'https://followup-server-1.onrender.com/api';

interface Incident {
  id: number;
  dateIncident: string;
  heureIncident: string;
  gravite: string;
  description: string;
  statut: string;
  idPatient: number;
  idImplant: number | null;
  idProcesseur: number | null;
  idMedecin: number | null;
  dateCreation: string;
  dateModification: string;
}

interface Patient {
  id: number;
  nom: string;
  prenom: string;
}

const getSeverityClass = (severity: string) => {
  if (!severity) return 'bg-gray-100 text-gray-700';
  const sev = severity.toUpperCase();
  switch (sev) {
    case 'CRITIQUE':
      return 'badge-critique';
    case 'MAJEUR':
      return 'badge-majeur';
    case 'MODERE':
      return 'badge-modere';
    case 'MINEUR':
      return 'badge-mineur';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const getStatusClass = (status: string) => {
  if (!status) return 'bg-gray-100 text-gray-700';
  const stat = status.toUpperCase();
  switch (stat) {
    case 'OUVERT':
      return 'badge-ouvert';
    case 'EN_COURS':
      return 'badge-encours';
    case 'RESOLU':
      return 'badge-resolu';
    case 'FERME':
      return 'badge-ferme';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [patients, setPatients] = useState<Map<number, Patient>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date' | 'severity'>('date');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log('[v0] Fetching incidents...');
        const incidentsRes = await fetch(`${API_BASE}/incidents/?limit=500`);

        if (!incidentsRes.ok) {
          throw new Error(`Failed to fetch incidents: ${incidentsRes.status}`);
        }

        const incidentsData = await incidentsRes.json();
        console.log('[v0] Incidents loaded:', incidentsData);
        setIncidents(Array.isArray(incidentsData) ? incidentsData : []);

        // Fetch patients data
        const patientMap = new Map<number, Patient>();
        const uniquePatientIds = [...new Set(incidentsData.map((i: Incident) => i.idPatient))];

        for (const patientId of uniquePatientIds) {
          try {
            const patientRes = await fetch(`${API_BASE}/patients/${patientId}`);
            if (patientRes.ok) {
              const patientData = await patientRes.json();
              patientMap.set(patientId, patientData);
            }
          } catch (err) {
            console.error(`[v0] Error fetching patient ${patientId}:`, err);
          }
        }

        setPatients(patientMap);
        setError(null);
      } catch (err) {
        console.error('[v0] Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredIncidents = useMemo(() => {
    if (!incidents || incidents.length === 0) return [];

    let result = [...incidents];

    if (searchQuery) {
      result = result.filter(
        (i) =>
          i.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.id.toString().includes(searchQuery) ||
          i.idPatient.toString().includes(searchQuery)
      );
    }

    if (severityFilter) {
      result = result.filter((i) => i.gravite?.toUpperCase() === severityFilter.toUpperCase());
    }

    if (statusFilter) {
      result = result.filter((i) => i.statut?.toUpperCase() === statusFilter.toUpperCase());
    }

    if (sortBy === 'date') {
      result.sort((a, b) => new Date(b.dateIncident).getTime() - new Date(a.dateIncident).getTime());
    } else {
      const severityOrder: Record<string, number> = { CRITIQUE: 0, MAJEUR: 1, MODERE: 2, MINEUR: 3 };
      result.sort((a, b) => {
        const orderA = severityOrder[a.gravite?.toUpperCase() || ''] ?? 4;
        const orderB = severityOrder[b.gravite?.toUpperCase() || ''] ?? 4;
        return orderA - orderB;
      });
    }

    return result;
  }, [incidents, searchQuery, severityFilter, statusFilter, sortBy]);

  const stats = useMemo(() => {
    if (!incidents || incidents.length === 0) return { total: 0, ouverts: 0, enCours: 0, resolus: 0, critiques: 0 };

    return {
      total: incidents.length,
      ouverts: incidents.filter((i) => i.statut?.toUpperCase() === 'OUVERT').length,
      enCours: incidents.filter((i) => i.statut?.toUpperCase() === 'EN_COURS').length,
      resolus: incidents.filter((i) => i.statut?.toUpperCase() === 'RESOLU').length,
      critiques: incidents.filter((i) => i.gravite?.toUpperCase() === 'CRITIQUE').length,
    };
  }, [incidents]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Gestion des Incidents</h1>
              <p className="text-sm text-muted-foreground">Tous les incidents du système</p>
            </div>
          </div>
          <Link href="/incidents/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nouvel Incident
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Total</p>
                <p className="text-3xl font-bold text-primary">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Ouverts</p>
                <p className="text-3xl font-bold text-blue-600">{stats.ouverts}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">En Cours</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.enCours}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Résolus</p>
                <p className="text-3xl font-bold text-green-600">{stats.resolus}</p>
              </div>
            </CardContent>
          </Card>
          <Card className={`border border-border ${stats.critiques > 0 ? 'ring-2 ring-red-500' : ''}`}>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Critiques</p>
                <p className={`text-3xl font-bold ${stats.critiques > 0 ? 'text-red-700 animate-pulse' : 'text-green-600'}`}>
                  {stats.critiques}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters & Search */}
        <Card className="border border-border">
          <CardHeader>
            <CardTitle className="text-base">Filtres et Recherche</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par ID, patient ou description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Toutes les gravités</option>
                <option value="CRITIQUE">Critique</option>
                <option value="MAJEUR">Majeur</option>
                <option value="MODERE">Modéré</option>
                <option value="MINEUR">Mineur</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Tous les statuts</option>
                <option value="OUVERT">Ouvert</option>
                <option value="EN_COURS">En cours</option>
                <option value="RESOLU">Résolu</option>
                <option value="FERME">Fermé</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'severity')}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="date">Trier: Date (récent)</option>
                <option value="severity">Trier: Gravité</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-700">Erreur de chargement</p>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Incidents Table */}
        {!loading && (
          <Card className="border border-border">
            <CardHeader>
              <CardTitle>Incidents</CardTitle>
              <CardDescription>{filteredIncidents.length} incident(s) trouvé(s)</CardDescription>
            </CardHeader>
            <CardContent>
              {filteredIncidents.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Aucun incident trouvé.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">ID</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Patient</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Date</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Gravité</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Description</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Statut</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredIncidents.map((incident) => {
                        const patient = patients.get(incident.idPatient);
                        return (
                          <tr key={incident.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                            <td className="py-3 px-4 font-mono text-xs font-medium">#{incident.id}</td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-foreground">
                                {patient ? `${patient.prenom} ${patient.nom}` : `Patient #${incident.idPatient}`}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-muted-foreground text-sm">
                              {new Date(incident.dateIncident).toLocaleDateString('fr-FR')}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityClass(incident.gravite)}`}>
                                {incident.gravite || 'N/A'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-foreground text-sm max-w-xs truncate">{incident.description || '-'}</td>
                            <td className="py-3 px-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(incident.statut)}`}>
                                {incident.statut || 'N/A'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <Link href={`/incidents/${incident.id}`}>
                                <Button variant="outline" size="sm">
                                  Détails
                                </Button>
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
