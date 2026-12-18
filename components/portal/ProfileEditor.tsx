'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/forms/FormField";

interface ProfileEditorProps {
  initialData: {
    name: string;
    email: string;
    role: string;
    department: string;
  };
}

export const ProfileEditor = ({ initialData }: ProfileEditorProps) => {
  const router = useRouter();
  const [formData, setFormData] = useState(initialData);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field: keyof typeof initialData, value: string) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        setMessage("Profile saved successfully.");
        router.refresh();
      } else {
        const result = await response.json();
        setMessage(result.message ?? "Unable to save profile.");
      }
    } catch {
      setMessage("Unable to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Profile details</h2>
        <p className="text-sm text-slate-500">
          Edit your fictional worker profile for this demo session.
        </p>
      </div>
      {message && <p role="status" className="text-sm text-[var(--color-green)]">{message}</p>}
      <div className="grid gap-6 md:grid-cols-2">
        <FormField label="Full name" htmlFor="name" required>
          <input
            id="name"
            maxLength={60}
            value={formData.name}
            onChange={(event) => handleChange("name", event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[var(--color-burgundy)]"
          />
        </FormField>
        <FormField label="Email" htmlFor="email" required>
          <input
            id="email"
            type="email"
            maxLength={80}
            value={formData.email}
            onChange={(event) => handleChange("email", event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[var(--color-burgundy)]"
          />
        </FormField>
        <FormField label="Role" htmlFor="role" required>
          <input
            id="role"
            maxLength={60}
            value={formData.role}
            onChange={(event) => handleChange("role", event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[var(--color-burgundy)]"
          />
        </FormField>
        <FormField label="Department" htmlFor="department" required>
          <input
            id="department"
            maxLength={60}
            value={formData.department}
            onChange={(event) => handleChange("department", event.target.value)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[var(--color-burgundy)]"
          />
        </FormField>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="lg" isLoading={isSaving}>
          Save profile
        </Button>
      </div>
    </form>
  );
};
