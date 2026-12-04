import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../app/components/ui/button';
import { Badge } from '../app/components/ui/badge';
import { Input } from '../app/components/ui/input';
import { Label } from '../app/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../app/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '../app/components/ui/alert';

// First shadcn/ui components on the new tokens. Switch Theme in the toolbar for dark mode.
const meta = { title: 'shadcn/Overview' } satisfies Meta;
export default meta;
type Story = StoryObj;

export const Buttons: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button>Kontakt</Button>
      <Button variant="secondary">Mehr erfahren</Button>
      <Button variant="outline">Abbrechen</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
      <Button variant="destructive">Löschen</Button>
    </div>
  ),
};

export const Badges: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Badge>Neu</Badge>
      <Badge variant="secondary">Smart Home</Badge>
      <Badge variant="outline">Photovoltaik</Badge>
      <Badge variant="destructive">Störung</Badge>
    </div>
  ),
};

export const FormField: Story = {
  render: () => (
    <div className="grid gap-2 max-w-sm">
      <Label htmlFor="email">E-Mail-Adresse</Label>
      <Input id="email" type="email" placeholder="name@beispiel.de" />
    </div>
  ),
};

export const CardExample: Story = {
  name: 'Card',
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Photovoltaik-Anlagen</CardTitle>
        <CardDescription>Planung und Installation</CardDescription>
      </CardHeader>
      <CardContent>
        <Button>Angebot anfragen</Button>
      </CardContent>
    </Card>
  ),
};

export const AlertExample: Story = {
  name: 'Alert',
  render: () => (
    <Alert className="max-w-md">
      <AlertTitle>Termin bestätigt</AlertTitle>
      <AlertDescription>Wir melden uns einen Tag vorher.</AlertDescription>
    </Alert>
  ),
};
