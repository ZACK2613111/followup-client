'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Users, AlertCircle, CheckCircle2, Clock, BarChart3, AlertTriangle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFetch } from '@/hooks/useFetch';

const API_BASE = 'https://followup-server-1.onrender.com/api';

interface Incident {
  id: number;
  dateIncident: string;
  heureIncident: string;
  gravite: 'MINEUR' | 'MODERE' | 'MAJEUR' | 'CRITIQUE';
  description: string;
  statut: 'OUVERT' | 'EN_COURS' | 'RESOLU' | 'FERME';
  idPatient: number;
  idImplant: number | null;
  idProcesseur: number | null;
  idMedecin: number | null;
}

const getSeverityColor = (severity: string) => {
  switch (severity) {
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

const getStatusColor = (status: string) => {
  switch (status) {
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

const SkeletonLoader = () => (
  <div className="space-y-3 animate-pulse">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="h-16 bg-gray-200 rounded-lg" />
    ))}
  </div>
);

export default function DashboardPage() {
  const { data: incidents, loading: incidentsLoading, error: incidentsError } = useFetch<Incident[]>(
    `${API_BASE}/incidents/?limit=500`
  );

  const [stats, setStats] = useState({
    total: 0,
    ouverts: 0,
    enCours: 0,
    resolus: 0,
    critiques: 0,
  });

  useEffect(() => {
    if (incidents && Array.isArray(incidents)) {
      setStats({
        total: incidents.length,
        ouverts: incidents.filter((i) => i.statut === 'OUVERT').length,
        enCours: incidents.filter((i) => i.statut === 'EN_COURS').length,
        resolus: incidents.filter((i) => i.statut === 'RESOLU').length,
        critiques: incidents.filter((i) => i.gravite === 'CRITIQUE').length,
      });
    }
  }, [incidents]);

  const recentIncidents = incidents?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Tableau de Bord</h1>
              <p className="text-sm text-muted-foreground">Suivi des Incidents Cochléaires - CHU Montpellier</p>
            </div>
          </div>
          <Link href="/incidents/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Déclarer un Incident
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
                <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Total Incidents
                </p>
                <p className="text-3xl font-bold text-primary">{stats.total}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Ouverts
                </p>
                <p className="text-3xl font-bold text-red-600">{stats.ouverts}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  En Cours
                </p>
                <p className="text-3xl font-bold text-yellow-600">{stats.enCours}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Résolus
                </p>
                <p className="text-3xl font-bold text-green-600">{stats.resolus}</p>
              </div>
            </CardContent>
          </Card>

          <Card className={`border border-border ${stats.critiques > 0 ? 'ring-2 ring-red-500' : ''}`}>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Critiques
                </p>
                <p className={`text-3xl font-bold ${stats.critiques > 0 ? 'text-red-700 animate-pulse' : 'text-green-600'}`}>
                  {stats.critiques}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Incidents Table */}
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>Incidents Récents</CardTitle>
            <CardDescription>5 derniers incidents déclarés</CardDescription>
          </CardHeader>
          <CardContent>
            {incidentsLoading ? (
              <SkeletonLoader />
            ) : incidentsError ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                Erreur de chargement : {incidentsError}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">#</th>
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Patient</th>
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Gravité</th>
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Description</th>
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Statut</th>
                      <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentIncidents.map((incident) => (
                      <tr key={incident.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs">#{incident.id}</td>
                        <td className="py-3 px-4 font-medium">Patient #{incident.idPatient}</td>
                        <td className="py-3 px-4 text-muted-foreground">{incident.dateIncident}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityColor(incident.gravite)}`}>
                            {incident.gravite}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground truncate max-w-xs">{incident.description}</td>
                        <td className="py-3 px-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(incident.statut)}`}>
                            {incident.statut}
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

        {/* Quick Access Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border border-border hover:border-primary/50 hover:bg-muted/30 transition-colors cursor-pointer">
            <CardHeader>
              <CardTitle className="text-base">Patients</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Gérer les patients et leur historique</p>
              <Link href="/patients">
                <Button variant="outline" size="sm" className="w-full">
                  Voir les Patients
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border border-border hover:border-primary/50 hover:bg-muted/30 transition-colors">
            <CardHeader>
              <CardTitle className="text-base">Tous les Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Registre complet des incidents</p>
              <Link href="/incidents">
                <Button variant="outline" size="sm" className="w-full">
                  Voir Tous les Incidents
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border border-border hover:border-primary/50 hover:bg-muted/30 transition-colors">
            <CardHeader>
              <CardTitle className="text-base">Analytique</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Statistiques et rapports</p>
              <Link href="/analytics">
                <Button variant="outline" size="sm" className="w-full">
                  Voir Analytique
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
