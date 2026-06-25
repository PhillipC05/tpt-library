'use client';

import { useState } from 'react';
import { Button, Card, Input, Label } from '@tpt/ui';

const emailTemplates = [
  { id: 'hold-available', name: 'Hold Available', subject: 'Your hold is ready for pickup', description: 'Sent when a held item is checked in and available at the pickup branch.' },
  { id: 'due-soon', name: 'Due Soon', subject: 'Items due in 2 days', description: 'Reminder sent 2 days before items are due.' },
  { id: 'overdue', name: 'Overdue Notice', subject: 'Overdue items', description: 'Sent when items are past their due date.' },
];

const initialSmtp = {
  host: 'smtp.gmail.com',
  port: '587',
  username: 'notifications@springfieldlibrary.org',
  password: '••••••••',
  fromName: 'Springfield Public Library',
  fromEmail: 'notifications@springfieldlibrary.org',
  useTls: true,
};

export default function NotificationsPage() {
  const [smtp, setSmtp] = useState(initialSmtp);
  const [templates, setTemplates] = useState(emailTemplates);
  const [editingTemplate, setEditingTemplate] = useState<string | null>(null);
  const [templateForm, setTemplateForm] = useState({ subject: '', description: '' });

  const startEdit = (t: { id: string; subject: string; description: string }) => {
    setEditingTemplate(t.id);
    setTemplateForm({ subject: t.subject, description: t.description });
  };

  const saveTemplate = () => {
    if (!editingTemplate) return;
    setTemplates((prev) =>
      prev.map((t) => (t.id === editingTemplate ? { ...t, subject: templateForm.subject, description: templateForm.description } : t))
    );
    setEditingTemplate(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Notification Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Configure email templates and SMTP settings.</p>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">Email Templates</h2>
        <div className="space-y-3">
          {templates.map((t) => (
            <Card key={t.id} className="border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-900">{t.name}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{t.description}</p>
                  {editingTemplate === t.id ? (
                    <div className="mt-3 space-y-2">
                      <div>
                        <Label htmlFor={`tpl-subject-${t.id}`}>Subject</Label>
                        <Input
                          id={`tpl-subject-${t.id}`}
                          value={templateForm.subject}
                          onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`tpl-desc-${t.id}`}>Description</Label>
                        <Input
                          id={`tpl-desc-${t.id}`}
                          value={templateForm.description}
                          onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-slate-600">Subject: <span className="font-medium">{t.subject}</span></p>
                  )}
                </div>
                <div className="ml-4 flex gap-2">
                  {editingTemplate === t.id ? (
                    <>
                      <Button variant="secondary" onClick={() => setEditingTemplate(null)} className="text-xs">Cancel</Button>
                      <Button onClick={saveTemplate} className="bg-blue-600 text-white hover:bg-blue-700 text-xs">Save</Button>
                    </>
                  ) : (
                    <button onClick={() => startEdit(t)} className="text-sm text-blue-600 hover:underline">Edit</button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Card className="border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">SMTP Configuration</h2>
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="smtp-host">SMTP Host</Label>
              <Input id="smtp-host" value={smtp.host} onChange={(e) => setSmtp({ ...smtp, host: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="smtp-port">Port</Label>
              <Input id="smtp-port" value={smtp.port} onChange={(e) => setSmtp({ ...smtp, port: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="smtp-username">Username</Label>
              <Input id="smtp-username" value={smtp.username} onChange={(e) => setSmtp({ ...smtp, username: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="smtp-password">Password</Label>
              <Input id="smtp-password" type="password" value={smtp.password} onChange={(e) => setSmtp({ ...smtp, password: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="smtp-from-name">From Name</Label>
              <Input id="smtp-from-name" value={smtp.fromName} onChange={(e) => setSmtp({ ...smtp, fromName: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="smtp-from-email">From Email</Label>
              <Input id="smtp-from-email" value={smtp.fromEmail} onChange={(e) => setSmtp({ ...smtp, fromEmail: e.target.value })} className="mt-1" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={smtp.useTls}
              onChange={(e) => setSmtp({ ...smtp, useTls: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300"
            />
            Use TLS
          </label>
          <div className="flex gap-2">
            <Button className="bg-blue-600 text-white hover:bg-blue-700">Save SMTP Settings</Button>
            <Button variant="secondary">Send Test Email</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
