'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const API_BASE = 'https://followup-server-1.onrender.com/api';

interface Patient {
  id: number;
  nom: string;
  prenom: string;
  dateNaissance?: string;
  telephone?: string;
  email?: string;
  adresse?: string;
  dateCreation?: string;
}

interface IncidentSummary {
  patientId: number;
  total: number;
  critiques: number;
  ouverts: number;
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [incidentsSummary, setIncidentsSummary] = useState<Map<number, IncidentSummary>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'incidents' | 'id'>('name');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log('[v0] Fetching patients...');

        // Fetch all patients
        const patientsRes = await fetch(`${API_BASE}/patients/?limit=500`);
        if (!patientsRes.ok) {
          throw new Error(`Failed to fetch patients: ${patientsRes.status}`);
        }

        const patientsData = await patientsRes.json();
        console.log('[v0] Patients loaded:', patientsData);
        setPatients(Array.isArray(patientsData) ? patientsData : []);

        // Fetch all incidents to summarize by patient
        const incidentsRes = await fetch(`${API_BASE}/incidents/?limit=500`);
        if (incidentsRes.ok) {
          const incidentsData = await incidentsRes.json();
          console.log('[v0] Incidents loaded for summary:', incidentsData);

          const summary = new Map<number, IncidentSummary>();

          if (Array.isArray(incidentsData)) {
            incidentsData.forEach((incident: any) => {
              const patientId = incident.idPatient;
              if (!summary.has(patientId)) {
                summary.set(patientId, {
                  patientId,
                  total: 0,
                  critiques: 0,
                  ouverts: 0,
                });
              }

              const stats = summary.get(patientId)!;
              stats.total++;
              if (incident.gravite?.toUpperCase() === 'CRITIQUE') stats.critiques++;
              if (incident.statut?.toUpperCase() === 'OUVERT') stats.ouverts++;
            });
          }

          setIncidentsSummary(summary);
        }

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

  const filteredPatients = useMemo(() => {
    if (!patients || patients.length === 0) return [];

    let result = [...patients];

    // Filter by search query
    if (searchQuery) {
      result = result.filter(
        (p) =>
          `${p.prenom} ${p.nom}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.id.toString().includes(searchQuery) ||
          p.telephone?.includes(searchQuery)
      );
    }

    // Sort
    if (sortBy === 'name') {
      result.sort((a, b) => a.nom.localeCompare(b.nom));
    } else if (sortBy === 'incidents') {
      result.sort((a, b) => {
        const aIncidents = incidentsSummary.get(a.id)?.total || 0;
        const bIncidents = incidentsSummary.get(b.id)?.total || 0;
        return bIncidents - aIncidents;
      });
    } else {
      result.sort((a, b) => a.id - b.id);
    }

    return result;
  }, [patients, searchQuery, sortBy, incidentsSummary]);

  const stats = useMemo(() => {
    let totalIncidents = 0;
    let totalCritiques = 0;
    let totalOuverts = 0;

    incidentsSummary.forEach((s) => {
      totalIncidents += s.total;
      totalCritiques += s.critiques;
      totalOuverts += s.ouverts;
    });

    return {
      patients: patients.length,
      totalIncidents,
      totalCritiques,
      totalOuverts,
    };
  }, [patients, incidentsSummary]);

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
              <h1 className="text-2xl font-bold text-foreground">Gestion des Patients</h1>
              <p className="text-sm text-muted-foreground">Répertoire complet des patients implantés</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Patients</p>
                <p className="text-3xl font-bold text-primary">{stats.patients}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Incidents Total</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalIncidents}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Critiques</p>
                <p className="text-3xl font-bold text-red-600">{stats.totalCritiques}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">Ouverts</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.totalOuverts}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Sort */}
        <Card className="border border-border">
          <CardHeader>
            <CardTitle className="text-base">Recherche et Filtres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom, ID ou téléphone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'incidents' | 'id')}
                className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="name">Trier: Nom</option>
                <option value="incidents">Trier: Incidents</option>
                <option value="id">Trier: ID</option>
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

        {/* Patients Table */}
        {!loading && (
          <Card className="border border-border">
            <CardHeader>
              <CardTitle>Patients</CardTitle>
              <CardDescription>{filteredPatients.length} patient(s) trouvé(s)</CardDescription>
            </CardHeader>
            <CardContent>
              {filteredPatients.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Aucun patient trouvé.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">ID</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Nom Complet</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Téléphone</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Email</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Incidents</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Critiques</th>
                        <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPatients.map((patient) => {
                        const incidents = incidentsSummary.get(patient.id);
                        return (
                          <tr key={patient.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                            <td className="py-3 px-4 font-mono text-xs font-medium">#{patient.id}</td>
                            <td className="py-3 px-4">
                              <Link href={`/patients/${patient.id}`} className="font-medium text-foreground hover:text-primary transition-colors">
                                {patient.prenom} {patient.nom}
                              </Link>
                            </td>
                            <td className="py-3 px-4 text-muted-foreground text-sm">{patient.telephone || '-'}</td>
                            <td className="py-3 px-4 text-muted-foreground text-sm truncate max-w-xs">{patient.email || '-'}</td>
                            <td className="py-3 px-4">
                              <span className="font-semibold text-foreground">{incidents?.total || 0}</span>
                            </td>
                            <td className="py-3 px-4">
                              {incidents && incidents.critiques > 0 ? (
                                <Badge variant="destructive">{incidents.critiques}</Badge>
                              ) : (
                                <span className="text-muted-foreground">0</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <Link href={`/patients/${patient.id}`}>
                                <Button variant="outline" size="sm">
                                  Voir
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
