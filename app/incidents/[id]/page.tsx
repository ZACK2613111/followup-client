'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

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

interface Suivi {
  id: number;
  dateSuivi: string;
  actionsPrises: string;
  idIncident: number;
  idMedecin: number | null;
  dateCreation: string;
  dateModification: string;
}

const getSeverityClass = (severity: string) => {
  if (!severity) return 'badge-mineur';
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
  if (!status) return 'badge-ouvert';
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

export default function IncidentDetailPage({ params: paramsPromise }: { params: Promise<{ id: string }> | { id: string } }) {
  const [incident, setIncident] = useState<Incident | null>(null);
  const [suivis, setSuivis] = useState<Suivi[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newSuiviText, setNewSuiviText] = useState('');
  const [submittingSuivi, setSubmittingSuivi] = useState(false);
  const [suivisLoading, setSuivisLoading] = useState(false);
  const [incidentId, setIncidentId] = useState<string | null>(null);

  // Handle params which can be Promise in Next.js 16
  useEffect(() => {
    (async () => {
      const params = await Promise.resolve(paramsPromise);
      setIncidentId(params.id);
    })();
  }, [paramsPromise]);

  useEffect(() => {
    if (!incidentId) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        console.log('[v0] Fetching incident:', incidentId);

        // Fetch incident
        const incidentRes = await fetch(`${API_BASE}/incidents/${incidentId}`);
        if (!incidentRes.ok) {
          throw new Error(`Failed to fetch incident: ${incidentRes.status}`);
        }

        const incidentData = await incidentRes.json();
        console.log('[v0] Incident data:', incidentData);
        setIncident(incidentData);

        // Fetch suivis
        const suivisRes = await fetch(`${API_BASE}/incidents/${incidentId}/suivis`);
        if (suivisRes.ok) {
          const suivisData = await suivisRes.json();
          console.log('[v0] Suivis data:', suivisData);
          setSuivis(Array.isArray(suivisData) ? suivisData : []);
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
  }, [incidentId]);

  const handleAddSuivi = async () => {
    if (!newSuiviText.trim() || !incidentId) return;

    try {
      setSubmittingSuivi(true);
      console.log('[v0] Adding suivi...');

      const response = await fetch(`${API_BASE}/incidents/${incidentId}/suivis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dateSuivi: new Date().toISOString().split('T')[0],
          actionsPrises: newSuiviText,
          idMedecin: null,
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to add suivi: ${response.status}`);
      }

      console.log('[v0] Suivi added successfully');

      // Refetch suivis
      setSuivisLoading(true);
      const suivisRes = await fetch(`${API_BASE}/incidents/${incidentId}/suivis`);
      if (suivisRes.ok) {
        const suivisData = await suivisRes.json();
        console.log('[v0] Updated suivis:', suivisData);
        setSuivis(Array.isArray(suivisData) ? suivisData : []);
      }
      setSuivisLoading(false);

      setNewSuiviText('');
    } catch (err) {
      console.error('[v0] Error adding suivi:', err);
      alert('Erreur lors de l\'ajout du suivi: ' + (err instanceof Error ? err.message : 'erreur inconnue'));
    } finally {
      setSubmittingSuivi(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card sticky top-0 z-40">
          <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-6">
            <Link href="/incidents">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-foreground">Erreur</h1>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-700">Erreur de chargement</p>
              <p className="text-sm text-red-600">{error || 'Incident non trouvé'}</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-6">
          <Link href="/incidents">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Incident #{incident.id}</h1>
            <p className="text-sm text-muted-foreground">Détails et historique de suivi</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        {/* Main Info Card */}
        <Card className="border border-border">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Informations Incident</CardTitle>
                <CardDescription>Date: {new Date(incident.dateIncident).toLocaleDateString('fr-FR')} à {incident.heureIncident}</CardDescription>
              </div>
              <div className="flex gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityClass(incident.gravite)}`}>
                  {incident.gravite}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(incident.statut)}`}>
                  {incident.statut}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Description */}
            <div className="border-b border-border pb-6">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase mb-2">Description</h3>
              <p className="text-foreground leading-relaxed">{incident.description}</p>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-xs text-muted-foreground font-semibold uppercase mb-2">Patient</p>
                <p className="text-foreground font-medium">Patient #{incident.idPatient}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-semibold uppercase mb-2">Médecin</p>
                <p className="text-foreground font-medium">{incident.idMedecin ? `Médecin #${incident.idMedecin}` : 'Non assigné'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-semibold uppercase mb-2">Équipement</p>
                <div className="space-y-1">
                  {incident.idImplant && <p className="text-foreground text-sm">Implant: #{incident.idImplant}</p>}
                  {incident.idProcesseur && <p className="text-foreground text-sm">Processeur: #{incident.idProcesseur}</p>}
                  {!incident.idImplant && !incident.idProcesseur && <p className="text-muted-foreground text-sm">-</p>}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Suivis Section */}
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>Historique des Suivis</CardTitle>
            <CardDescription>{suivis.length} suivi(s)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Add New Suivi */}
            <div className="border-b border-border pb-6">
              <h3 className="text-sm font-semibold text-foreground mb-3">Ajouter un suivi</h3>
              <div className="flex gap-2">
                <Textarea
                  placeholder="Décrivez les actions prises..."
                  value={newSuiviText}
                  onChange={(e) => setNewSuiviText(e.target.value)}
                  className="flex-1 resize-none"
                  rows={2}
                />
                <Button 
                  onClick={handleAddSuivi} 
                  disabled={submittingSuivi || !newSuiviText.trim()}
                  className="h-auto"
                >
                  {submittingSuivi ? 'Ajout...' : 'Ajouter'}
                </Button>
              </div>
            </div>

            {/* Suivis List */}
            {suivisLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : suivis.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>Aucun suivi pour le moment</p>
              </div>
            ) : (
              <div className="space-y-4">
                {suivis.map((suivi) => (
                  <div key={suivi.id} className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-xs font-mono text-muted-foreground">Suivi #{suivi.id}</p>
                      <p className="text-xs text-muted-foreground">{new Date(suivi.dateSuivi).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <p className="text-foreground leading-relaxed">{suivi.actionsPrises}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
