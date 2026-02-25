'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const API_BASE = 'https://followup-server-1.onrender.com/api';

export default function NewIncidentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    idPatient: '',
    dateIncident: '',
    heureIncident: '',
    gravite: 'MINEUR',
    description: '',
    idImplant: '',
    idProcesseur: '',
    idMedecin: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.idPatient || parseInt(formData.idPatient) <= 0) {
      newErrors.idPatient = 'ID patient requis et doit être positif';
    }
    if (!formData.dateIncident) {
      newErrors.dateIncident = 'Date requise';
    }
    if (!formData.heureIncident) {
      newErrors.heureIncident = 'Heure requise';
    }
    if (!formData.gravite) {
      newErrors.gravite = 'Gravité requise';
    }
    if (!formData.description || formData.description.length < 5) {
      newErrors.description = 'Description requise (minimum 5 caractères)';
    }
    if (formData.description.length > 2000) {
      newErrors.description = 'Description trop longue (maximum 2000 caractères)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/incidents/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dateIncident: formData.dateIncident,
          heureIncident: formData.heureIncident,
          gravite: formData.gravite,
          description: formData.description,
          idPatient: parseInt(formData.idPatient),
          idImplant: formData.idImplant ? parseInt(formData.idImplant) : null,
          idProcesseur: formData.idProcesseur ? parseInt(formData.idProcesseur) : null,
          idMedecin: formData.idMedecin ? parseInt(formData.idMedecin) : null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Erreur ${response.status}`);
      }

      const result = await response.json();
      setSuccess(true);
      
      setTimeout(() => {
        router.push(`/incidents/${result.id}`);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création de l\'incident');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.idPatient && formData.dateIncident && formData.heureIncident && formData.description.length >= 5;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-6 py-6">
          <Link href="/incidents">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Déclarer un Incident</h1>
            <p className="text-sm text-muted-foreground">Enregistrer un nouvel incident cochléaire</p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl items-center justify-center px-6 py-12">
        <Card className="w-full border border-border">
          <CardHeader>
            <CardTitle>Formulaire de Déclaration</CardTitle>
            <CardDescription>Complétez tous les champs requis (*)</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-700">Erreur</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-700">Succès</p>
                  <p className="text-sm text-green-600">Incident déclaré avec succès. Redirection...</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Patient ID */}
              <div>
                <Label htmlFor="idPatient" className="text-sm font-medium">
                  ID Patient *
                </Label>
                <Input
                  id="idPatient"
                  name="idPatient"
                  type="number"
                  placeholder="Ex: 1"
                  value={formData.idPatient}
                  onChange={handleChange}
                  className={errors.idPatient ? 'border-red-500' : ''}
                />
                {errors.idPatient && (
                  <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.idPatient}
                  </p>
                )}
              </div>

              {/* Date & Heure */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dateIncident" className="text-sm font-medium">
                    Date Incident *
                  </Label>
                  <Input
                    id="dateIncident"
                    name="dateIncident"
                    type="date"
                    value={formData.dateIncident}
                    onChange={handleChange}
                    className={errors.dateIncident ? 'border-red-500' : ''}
                  />
                  {errors.dateIncident && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.dateIncident}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="heureIncident" className="text-sm font-medium">
                    Heure Incident *
                  </Label>
                  <Input
                    id="heureIncident"
                    name="heureIncident"
                    type="time"
                    value={formData.heureIncident}
                    onChange={handleChange}
                    className={errors.heureIncident ? 'border-red-500' : ''}
                  />
                  {errors.heureIncident && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.heureIncident}
                    </p>
                  )}
                </div>
              </div>

              {/* Gravité */}
              <div>
                <Label htmlFor="gravite" className="text-sm font-medium">
                  Gravité *
                </Label>
                <select
                  id="gravite"
                  name="gravite"
                  value={formData.gravite}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="MINEUR" className="bg-green-50">Mineur</option>
                  <option value="MODERE" className="bg-yellow-50">Modéré</option>
                  <option value="MAJEUR" className="bg-orange-50">Majeur</option>
                  <option value="CRITIQUE" className="bg-red-50">Critique</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label htmlFor="description" className="text-sm font-medium">
                    Description *
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    {formData.description.length} / 2000
                  </span>
                </div>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Décrivez l'incident en détail..."
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className={`resize-none ${errors.description ? 'border-red-500' : ''}`}
                />
                {errors.description && (
                  <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Optional Fields */}
              <div className="border-t border-border pt-6">
                <p className="text-sm font-medium text-muted-foreground mb-4">Champs optionnels</p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="idImplant" className="text-sm font-medium">
                      ID Implant
                    </Label>
                    <Input
                      id="idImplant"
                      name="idImplant"
                      type="number"
                      placeholder="Ex: 1"
                      value={formData.idImplant}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="idProcesseur" className="text-sm font-medium">
                      ID Processeur
                    </Label>
                    <Input
                      id="idProcesseur"
                      name="idProcesseur"
                      type="number"
                      placeholder="Ex: 1"
                      value={formData.idProcesseur}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <Label htmlFor="idMedecin" className="text-sm font-medium">
                      ID Médecin
                    </Label>
                    <Input
                      id="idMedecin"
                      name="idMedecin"
                      type="number"
                      placeholder="Ex: 1"
                      value={formData.idMedecin}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-6 border-t border-border">
                <Link href="/incidents" className="flex-1">
                  <Button variant="outline" className="w-full" disabled={loading}>
                    Annuler
                  </Button>
                </Link>
                <Button
                  type="submit"
                  disabled={loading || !isFormValid || success}
                  className="flex-1 gap-2"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? 'Envoi en cours...' : 'Déclarer l\'Incident'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
