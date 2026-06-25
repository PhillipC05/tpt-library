'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button, Card, Input, Label } from '@tpt/ui';
import type { LibrarySettings } from '@tpt/api-client';
import { getAuthedClient } from '../lib/api';

const subSettings = [
  { title: 'Branches & Locations', description: 'Manage library branches, locations, and shelf assignments', href: '/settings/branches' },
  { title: 'Loan Policies', description: 'Configure loan periods, renewal rules by format', href: '/settings/loan-policies' },
  { title: 'Fine Policies', description: 'Set daily rates and maximum fines by format', href: '/settings/fine-policies' },
  { title: 'Notifications', description: 'Email templates and SMTP configuration', href: '/settings/notifications' },
];

export default function SettingsPage() {
  const [libraryInfo, setLibraryInfo] = useState<LibrarySettings>({
    name: '',
    address: '',
    phone: '',
    email: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAuthedClient().settings.get();
      setLibraryInfo({ name: data.name, address: data.address, phone: data.phone, email: data.email, website: data.website });
    } catch {
      setErrorMsg('Failed to load settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await getAuthedClient().settings.update(libraryInfo);
      setLibraryInfo(updated);
      setStatusMsg('Settings saved.');
    } catch {
      setErrorMsg('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Configure your library system settings and policies.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {subSettings.map((s) => (
          <a key={s.href} href={s.href}>
            <Card className="cursor-pointer border border-slate-200 bg-white p-6 transition-colors hover:border-blue-300 hover:bg-blue-50/30">
              <h2 className="text-lg font-semibold text-slate-900">{s.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{s.description}</p>
            </Card>
          </a>
        ))}
      </div>

      <Card className="border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Library Information</h2>
        {loading ? (
          <p className="mt-4 text-sm text-slate-500">Loading…</p>
        ) : (
          <div className="mt-4 space-y-4">
            {errorMsg && <p className="text-sm text-red-600">{errorMsg}</p>}
            {statusMsg && <p className="text-sm text-green-600">{statusMsg}</p>}
            <div>
              <Label htmlFor="lib-name">Library Name</Label>
              <Input
                id="lib-name"
                value={libraryInfo.name}
                onChange={(e) => setLibraryInfo({ ...libraryInfo, name: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="lib-address">Address</Label>
              <Input
                id="lib-address"
                value={libraryInfo.address}
                onChange={(e) => setLibraryInfo({ ...libraryInfo, address: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="lib-phone">Phone</Label>
                <Input
                  id="lib-phone"
                  value={libraryInfo.phone}
                  onChange={(e) => setLibraryInfo({ ...libraryInfo, phone: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="lib-email">Email</Label>
                <Input
                  id="lib-email"
                  value={libraryInfo.email}
                  onChange={(e) => setLibraryInfo({ ...libraryInfo, email: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
            <Button onClick={handleSave} disabled={saving} className="bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60">
              {saving ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
