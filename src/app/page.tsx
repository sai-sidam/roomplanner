"use client";

import { FormEvent, useState } from "react";

type DesignFormState = {
  roomType: string;
  designStyle: string;
  houseGoal: string;
  colorPalette: string;
  budget: string;
  constraints: string;
};

const initialState: DesignFormState = {
  roomType: "Living Room",
  designStyle: "Modern Minimal",
  houseGoal: "Make it warm, cozy, and functional for family time",
  colorPalette: "Warm neutrals with olive accents",
  budget: "Medium",
  constraints: "",
};

export default function Home() {
  const [form, setForm] = useState<DesignFormState>(initialState);
  const [designPlan, setDesignPlan] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as {
        designPlan?: string;
        error?: string;
      };

      if (!response.ok) {
        setDesignPlan("");
        setError(data.error ?? "Unable to generate design.");
        return;
      }

      setDesignPlan(data.designPlan ?? "");
    } catch {
      setError("Network error while contacting Gemini API.");
      setDesignPlan("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10 sm:px-10">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Interior AI Designer
        </h1>
        <p className="max-w-3xl text-sm text-zinc-600 dark:text-zinc-300 sm:text-base">
          Build room-by-room concepts for your new house using Gemini. Share
          your style, goals, and constraints to get a practical design plan.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <Field
            label="Room Type"
            value={form.roomType}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, roomType: value }))
            }
          />
          <Field
            label="Design Style"
            value={form.designStyle}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, designStyle: value }))
            }
          />
          <Field
            label="Main Goal"
            value={form.houseGoal}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, houseGoal: value }))
            }
          />
          <Field
            label="Color Palette"
            value={form.colorPalette}
            onChange={(value) =>
              setForm((prev) => ({ ...prev, colorPalette: value }))
            }
          />
          <Field
            label="Budget Level"
            value={form.budget}
            onChange={(value) => setForm((prev) => ({ ...prev, budget: value }))}
          />
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Constraints (optional)
            <textarea
              className="mt-1 min-h-24 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none ring-indigo-200 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950"
              placeholder="Examples: no wall drilling, toddler-safe furniture, keep existing sofa"
              value={form.constraints}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, constraints: event.target.value }))
              }
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-400"
          >
            {loading ? "Designing..." : "Generate Interior Plan"}
          </button>
        </form>

        <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-3 text-lg font-semibold">Design Output</h2>
          {error && (
            <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}
          {designPlan ? (
            <pre className="whitespace-pre-wrap text-sm leading-6 text-zinc-800 dark:text-zinc-200">
              {designPlan}
            </pre>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Your personalized room plan will appear here.
            </p>
          )}
        </article>
      </section>
    </main>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">
      {label}
      <input
        className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none ring-indigo-200 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
