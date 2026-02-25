'use client';

import { ArrowLeft, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function AnalyticsPage() {
  const severityData = [
    { severity: 'Critique', count: 5, percentage: 8 },
    { severity: 'Majeur', count: 18, percentage: 28 },
    { severity: 'Modéré', count: 28, percentage: 43 },
    { severity: 'Mineur', count: 16, percentage: 25 },
  ];

  const monthlyData = [
    { month: 'Jan', incidents: 12, resolved: 10 },
    { month: 'Fév', incidents: 18, resolved: 15 },
    { month: 'Mar', incidents: 14, resolved: 12 },
    { month: 'Avr', incidents: 22, resolved: 18 },
    { month: 'Mai', incidents: 25, resolved: 22 },
    { month: 'Juin', incidents: 28, resolved: 25 },
  ];

  const responseTimeData = [
    { category: '< 1h', count: 12, percentage: 18 },
    { category: '1-2h', count: 24, percentage: 37 },
    { category: '2-4h', count: 18, percentage: 27 },
    { category: '> 4h', count: 12, percentage: 18 },
  ];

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
            <h1 className="text-2xl font-bold text-foreground">Statistiques et Analyses</h1>
            <p className="text-sm text-muted-foreground">Tableau de bord analytique du système FollowUp</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total Incidents</p>
                <p className="text-3xl font-bold text-primary">67</p>
                <div className="flex items-center gap-1 text-sm text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                  <span>+8% ce mois</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Taux de Résolution</p>
                <p className="text-3xl font-bold text-accent">87%</p>
                <div className="flex items-center gap-1 text-sm text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                  <span>+5% ce mois</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Temps Moyen Résolution</p>
                <p className="text-3xl font-bold text-blue-600">2.4 jours</p>
                <div className="flex items-center gap-1 text-sm text-emerald-600">
                  <TrendingDown className="h-4 w-4" />
                  <span>-12% ce mois</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Satisfaction Patient</p>
                <p className="text-3xl font-bold text-emerald-600">92%</p>
                <div className="flex items-center gap-1 text-sm text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                  <span>+3% ce mois</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Severity Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Distribution par Gravité</CardTitle>
              <CardDescription>Répartition des incidents selon leur niveau de gravité</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {severityData.map((item) => (
                <div key={item.severity}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">{item.severity}</span>
                    <span className="text-sm font-semibold text-foreground">{item.count} ({item.percentage}%)</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        item.severity === 'Critique'
                          ? 'bg-red-600'
                          : item.severity === 'Majeur'
                          ? 'bg-orange-600'
                          : item.severity === 'Modéré'
                          ? 'bg-yellow-600'
                          : 'bg-emerald-600'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Response Time Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Temps de Réponse</CardTitle>
              <CardDescription>Distribution du temps de première réponse</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {responseTimeData.map((item) => (
                <div key={item.category}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">{item.category}</span>
                    <span className="text-sm font-semibold text-foreground">{item.count} ({item.percentage}%)</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Monthly Trend */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Tendance Mensuelle</CardTitle>
            <CardDescription>Évolution des incidents et résolutions au cours des 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {monthlyData.map((item) => (
                <div key={item.month}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">{item.month}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.incidents} incidents, {item.resolved} résolus
                    </span>
                  </div>
                  <div className="flex gap-2 h-6">
                    <div className="flex-1 bg-red-600/20 rounded-sm relative">
                      <div
                        className="h-full bg-red-600 rounded-sm transition-all"
                        style={{ width: `${(item.incidents / 30) * 100}%` }}
                      />
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-red-700">
                        {item.incidents}
                      </span>
                    </div>
                    <div className="flex-1 bg-emerald-600/20 rounded-sm relative">
                      <div
                        className="h-full bg-emerald-600 rounded-sm transition-all"
                        style={{ width: `${(item.resolved / 30) * 100}%` }}
                      />
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-700">
                        {item.resolved}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Implant Types Performance */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Performance par Type d'Implant</CardTitle>
            <CardDescription>Analyse comparative des incidents par marque d'implant</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Type d'Implant</th>
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Incidents</th>
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Taux de Gravité</th>
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">MTBF (jours)</th>
                    <th className="text-left py-3 px-4 font-semibold text-muted-foreground">Tendance</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { type: 'Advanced Bionics', incidents: 18, severity: '12%', mtbf: 245, trend: 'down' },
                    { type: 'Cochlear', incidents: 22, severity: '18%', mtbf: 198, trend: 'up' },
                    { type: 'MedEL', incidents: 15, severity: '8%', mtbf: 312, trend: 'down' },
                    { type: 'Oticon Médical', incidents: 12, severity: '6%', mtbf: 356, trend: 'stable' },
                  ].map((item) => (
                    <tr key={item.type} className="border-b border-border hover:bg-muted/50">
                      <td className="py-3 px-4 font-medium text-foreground">{item.type}</td>
                      <td className="py-3 px-4 text-foreground">{item.incidents}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-muted rounded h-1.5">
                            <div
                              className="bg-orange-600 h-1.5 rounded"
                              style={{ width: `${parseInt(item.severity)}%` }}
                            />
                          </div>
                          <span className="text-sm">{item.severity}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-foreground">{item.mtbf} j</td>
                      <td className="py-3 px-4">
                        <Badge variant={item.trend === 'down' ? 'secondary' : item.trend === 'up' ? 'destructive' : 'outline'}>
                          {item.trend === 'down' ? '↓ Diminution' : item.trend === 'up' ? '↑ Augmentation' : '→ Stable'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
