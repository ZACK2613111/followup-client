'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const API_BASE = 'https://followup-server-1.onrender.com/api';

interface Incident {
  id: number;
  dateIncident: string;
  heureIncident: string;
  gravite: string;
  description: string;
  statut: string;
  idPatient: number;
}

const getSeverityClass = (severity: string) => {
  if (!severity) return 'bg-gray-100 text-gray-700';
  const sev = severity.toUpperCase();
  switch (sev) {
    case 'CRITIQUE':
      return 'bg-red-900 text-red-50 animate-pulse';
    case 'MAJEUR':
      return 'bg-red-100 text-red-700';
    case 'MODERE':
      return 'bg-yellow-100 text-yellow-700';
    case 'MINEUR':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const getStatusClass = (status: string) => {
  if (!status) return 'bg-gray-100 text-gray-700';
  const stat = status.toUpperCase();
  switch (stat) {
    case 'OUVERT':
      return 'bg-blue-100 text-blue-700';
    case 'EN_COURS':
      return 'bg-yellow-100 text-yellow-700';
    case 'RESOLU':
      return 'bg-green-100 text-green-700';
    case 'FERME':
      return 'bg-gray-100 text-gray-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

export default function PatientIncidentsPage({ params }: { params: { id: string } }) {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'severity'>('date');

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true);
        console.log('[v0] Fetching incidents for patient:', params.id);
        const response = await fetch(`${API_BASE}/patients/${params.id}/incidents`);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('[v0] Incidents fetched:', data);
        setIncidents(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        console.error('[v0] Error fetching incidents:', err);
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
        setIncidents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, [params.id]);

  const sortedIncidents = useMemo(() => {
    if (!incidents || incidents.length === 0) return [];

    let result = [...incidents];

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
  }, [incidents, sortBy]);

  const stats = useMemo(() => {
    if (!incidents) return { total: 0, ouverts: 0, enCours: 0, resolus: 0, critiques: 0 };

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
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-6">
          <Link href="/patients">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Patient #{params.id}</h1>
            <p className="text-sm text-muted-foreground">Historique des incidents</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        {/* Statistics */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{stats.total}</p>
                <p className="text-sm text-muted-foreground mt-1">Total</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{stats.ouverts}</p>
                <p className="text-sm text-muted-foreground mt-1">Ouverts</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-yellow-600">{stats.enCours}</p>
                <p className="text-sm text-muted-foreground mt-1">En Cours</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{stats.resolus}</p>
                <p className="text-sm text-muted-foreground mt-1">Résolus</p>
              </div>
            </CardContent>
          </Card>
          <Card className={`border border-border ${stats.critiques > 0 ? 'ring-2 ring-red-500' : ''}`}>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className={`text-3xl font-bold ${stats.critiques > 0 ? 'text-red-700 animate-pulse' : 'text-green-600'}`}>
                  {stats.critiques}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Critiques</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sorting */}
        <div className="flex justify-end gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'severity')}
            className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="date">Trier par Date (récent)</option>
            <option value="severity">Trier par Gravité</option>
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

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

        {/* Incidents Table */}
        {!loading && (
          <Card className="border border-border">
            <CardHeader>
              <CardTitle>Incidents du Patient</CardTitle>
              <CardDescription>Tous les incidents déclarés pour ce patient</CardDescription>
            </CardHeader>
            <CardContent>
              {sortedIncidents.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Aucun incident trouvé pour ce patient.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">ID</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Date</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Gravité</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Description</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Statut</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedIncidents.map((incident) => (
                        <tr key={incident.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                          <td className="py-3 px-4 font-mono text-xs font-medium">#{incident.id}</td>
                          <td className="py-3 px-4 text-muted-foreground text-sm">
                            {incident.dateIncident} {incident.heureIncident ? `${incident.heureIncident}` : ''}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityClass(incident.gravite)}`}>
                              {incident.gravite || 'N/A'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-foreground text-sm truncate max-w-xs">{incident.description || '-'}</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(incident.statut)}`}>
                              {incident.statut || 'N/A'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <Link href={`/incidents/${incident.id}`}>
                              <Button variant="outline" size="sm">
                                Voir
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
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
