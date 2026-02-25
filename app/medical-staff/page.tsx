'use client';

import { ArrowLeft, Phone, Mail, Briefcase, Award } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const medicalStaff = [
  {
    id: 1,
    name: 'Dr. Martin Dupont',
    role: 'Chirurgien ORL - Chef de Service',
    specialty: 'Chirurgie Otologique',
    email: 'martin.dupont@chu-montpellier.fr',
    phone: '04 67 33 67 33',
    incidents: 34,
    experience: '20 ans',
    status: 'Disponible',
  },
  {
    id: 2,
    name: 'Dr. Sophie Bernard',
    role: 'Médecin ORL - Spécialiste Implants',
    specialty: 'Implantologie Cochléaire',
    email: 'sophie.bernard@chu-montpellier.fr',
    phone: '04 67 33 67 34',
    incidents: 28,
    experience: '15 ans',
    status: 'En consultation',
  },
  {
    id: 3,
    name: 'Dr. Jean Leclerc',
    role: 'Audiologiste',
    specialty: 'Audiologie et Réglage',
    email: 'jean.leclerc@chu-montpellier.fr',
    phone: '04 67 33 67 35',
    incidents: 24,
    experience: '12 ans',
    status: 'Disponible',
  },
  {
    id: 4,
    name: 'Marie Rousset',
    role: 'Orthophoniste',
    specialty: 'Rééducation et Suivi Auditif',
    email: 'marie.rousset@chu-montpellier.fr',
    phone: '04 67 33 67 36',
    incidents: 18,
    experience: '8 ans',
    status: 'En séance',
  },
  {
    id: 5,
    name: 'Pr. Laurent Michaud',
    role: 'Psychologue Clinicien',
    specialty: 'Suivi Psychologique Patients',
    email: 'laurent.michaud@chu-montpellier.fr',
    phone: '04 67 33 67 37',
    incidents: 12,
    experience: '18 ans',
    status: 'Disponible',
  },
  {
    id: 6,
    name: 'Thomas Gibert',
    role: 'Technicien Biomédical',
    specialty: 'Maintenance Implants',
    email: 'thomas.gibert@chu-montpellier.fr',
    phone: '04 67 33 67 38',
    incidents: 8,
    experience: '6 ans',
    status: 'Disponible',
  },
];

export default function MedicalStaffPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Équipe Médicale</h1>
            <p className="text-sm text-muted-foreground">Répertoire des professionnels du CHU Montpellier</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Team Stats */}
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{medicalStaff.length}</p>
                <p className="text-sm text-muted-foreground">Professionnels</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-accent">14.3</p>
                <p className="text-sm text-muted-foreground">Expérience Moyenne</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-emerald-600">124</p>
                <p className="text-sm text-muted-foreground">Incidents Traités</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Staff Directory */}
        <div className="space-y-4">
          {medicalStaff.map((staff) => (
            <Card key={staff.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {/* Info */}
                  <div>
                    <h3 className="text-lg font-bold text-foreground">{staff.name}</h3>
                    <p className="text-sm text-primary font-medium mt-1">{staff.role}</p>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <Badge variant="outline">{staff.specialty}</Badge>
                      <Badge variant={staff.status === 'Disponible' ? 'secondary' : 'default'}>
                        {staff.status}
                      </Badge>
                    </div>
                  </div>

                  {/* Contact & Details */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <a href={`mailto:${staff.email}`} className="text-sm text-primary hover:underline">
                        {staff.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a href={`tel:${staff.phone}`} className="text-sm text-primary hover:underline">
                        {staff.phone}
                      </a>
                    </div>
                  </div>

                  {/* Stats & Actions */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs uppercase font-semibold">Incidents</p>
                        <p className="font-bold text-lg text-foreground">{staff.incidents}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs uppercase font-semibold">Expérience</p>
                        <p className="font-bold text-lg text-foreground">{staff.experience}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Mail className="h-4 w-4 mr-1" />
                        Contacter
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Briefcase className="h-4 w-4 mr-1" />
                        Profil
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Department Info */}
        <Card className="mt-12 bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-base">À Propos du Service ORL</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground leading-relaxed">
              Le service d'oto-rhino-laryngologie du CHU de Montpellier est l'un des centres français de référence pour la pose d'implants cochléaires. 
              Notre équipe pluridisciplinaire est composée de chirurgiens, médecins, audiologistes, orthophonistes et psychologues dédiés à la prise en charge complète 
              des patients implantés. Nous assurons un suivi à vie et proposons une expertise reconnue dans le domaine de l'implantologie cochléaire.
            </p>
            <div className="mt-4 pt-4 border-t border-primary/20">
              <p className="text-sm font-semibold text-foreground">Horaires d'ouverture:</p>
              <p className="text-sm text-muted-foreground mt-2">Lundi - Vendredi: 08:00 - 18:00</p>
              <p className="text-sm text-muted-foreground">Samedi (d'urgence): 09:00 - 12:00</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
