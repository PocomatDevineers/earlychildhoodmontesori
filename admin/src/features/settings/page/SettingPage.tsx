import { useState, type FormEvent } from "react";
import { Clock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useAuth } from "@/lib/auth/AuthProvider";
import { formatTime } from "@/lib/utils/format";
import {
  defaultSettings,
  settingsSchema,
  type Settings,
} from "@/types/settings";
import { FormField } from "@/components/forms/Formfield";

export default function SettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [error, setError] = useState("");

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (error) setError("");
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const parsed = settingsSchema.safeParse(settings);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    setSettings(parsed.data);
    toast.success("Settings saved");
  }

  return (
    <div className="settings-layout">
      <section className="panel settings-panel">
        <h2>School Details</h2>
        <form onSubmit={submit}>
          <div className="form-grid">
            <FormField label="School name" htmlFor="schoolName" required>
              <Input
                id="schoolName"
                value={settings.schoolName}
                onChange={(e) => set("schoolName", e.target.value)}
              />
            </FormField>
            <FormField label="Admin display name" htmlFor="adminName" required>
              <Input
                id="adminName"
                value={settings.adminName}
                onChange={(e) => set("adminName", e.target.value)}
              />
            </FormField>
            <FormField label="School email" htmlFor="email" required>
              <Input
                id="email"
                type="email"
                value={settings.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </FormField>
            <FormField label="Phone" htmlFor="phone" required>
              <Input
                id="phone"
                value={settings.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </FormField>
            <FormField label="Address" htmlFor="address" required className="sm:col-span-2">
              <Input
                id="address"
                value={settings.address}
                onChange={(e) => set("address", e.target.value)}
              />
            </FormField>
            <FormField label="Working days" htmlFor="workingDays" required>
              <Input
                id="workingDays"
                value={settings.workingDays}
                onChange={(e) => set("workingDays", e.target.value)}
              />
            </FormField>
            <FormField label="Opening time" htmlFor="openTime" required>
              <Input
                id="openTime"
                type="time"
                value={settings.openTime}
                onChange={(e) => set("openTime", e.target.value)}
              />
            </FormField>
            <FormField label="Closing time" htmlFor="closeTime" required>
              <Input
                id="closeTime"
                type="time"
                value={settings.closeTime}
                onChange={(e) => set("closeTime", e.target.value)}
              />
            </FormField>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="settings-actions">
            <Button type="submit" className="primary-button">
              Save settings
            </Button>
          </div>
        </form>
      </section>

      <aside className="settings-aside">
        <section className="panel">
          <ShieldCheck size={27} />
          <h2>Admin Account</h2>
          <strong>{user?.username ?? "—"}</strong>
          <p className="account-email">{user?.email ?? "—"}</p>
          <span className="status status-active">Local administrator</span>
        </section>

        <section className="settings-connection">
          <h2>Independent workspace</h2>
          <p>
            Records and content are saved for this admin panel. The public school
            website has its own content.
          </p>
          <p>
            <Clock size={16} /> {settings.workingDays}
            <br />
            {formatTime(settings.openTime)} – {formatTime(settings.closeTime)}
          </p>
        </section>
      </aside>
    </div>
  );
}