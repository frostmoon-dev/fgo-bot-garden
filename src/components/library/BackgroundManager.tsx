"use client";

import { unwrap } from "@/lib/actionResult";
import { useState } from "react";
import { deleteBackground, saveBackground, type BackgroundInput } from "@/app/actions/library";
import { uploadImage } from "@/components/editor/sheetTools";
import { Button } from "@/components/ui/Button";
import { ErrorText } from "@/components/ui/ErrorText";
import { Label, TextInput } from "@/components/ui/Field";
import { useAsync } from "@/components/ui/useAsync";
import type { BackgroundView } from "@/lib/types";
import { askConfirm } from "@/components/ui/dialogs";

const EMPTY: BackgroundInput = { key: "", label: "", imageUrl: "", description: "", musicUrl: "" };

// Sound files go up as they are: unlike images, they can't be shrunk in the browser.
async function uploadMusic(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("kind", "music");
  const res = await fetch("/api/uploads", { method: "POST", body: form });
  const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !json.url) throw new Error(json.error ?? `Upload failed (${res.status})`);
  return json.url;
}

function BackgroundForm({ initial, id, onDone }: { initial: BackgroundInput; id: string | null; onDone: () => void }) {
  const [form, setForm] = useState(initial);
  const { pending, error, run } = useAsync();
  const set = (patch: Partial<BackgroundInput>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="card max-w-3xl space-y-6 p-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Label title="Id" hint="Used in {scene:id}. Lowercase, no spaces.">
          <TextInput
            value={form.key}
            onChange={(e) => set({ key: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "_") })}
            placeholder="chaldea_hall"
          />
        </Label>
        <Label title="Label">
          <TextInput value={form.label} onChange={(e) => set({ label: e.target.value })} placeholder="Chaldea — main hall" />
        </Label>
      </div>
      <Label title="Description" hint="The AI reads this to pick a scene.">
        <TextInput value={form.description} onChange={(e) => set({ description: e.target.value })} />
      </Label>
      <div className="grid gap-6 sm:grid-cols-2">
        <Label title="Image path or URL" hint="Example: /assets/backgrounds/hall.webp">
          <TextInput value={form.imageUrl} onChange={(e) => set({ imageUrl: e.target.value })} />
        </Label>
        <Label title="…or upload">
          <input
            type="file"
            accept="image/png,image/webp,image/jpeg"
            className="block w-full text-sm file:mr-4 file:min-h-10 file:rounded-lg file:border-0 file:bg-raised file:px-4 file:text-ink"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) run(async () => set({ imageUrl: await uploadImage(file, "backgrounds") }));
            }}
          />
        </Label>
      </div>
      {form.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- user-supplied URLs of any size
        <img src={form.imageUrl} alt="" className="aspect-video w-full max-w-md rounded-lg object-cover" />
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <Label title="Music (optional)" hint="Loops while this background is on screen. A direct link to an MP3 or M4A file.">
          <TextInput value={form.musicUrl ?? ""} onChange={(e) => set({ musicUrl: e.target.value })} placeholder="https://…/night-theme.mp3" />
        </Label>
        <Label title="…or upload" hint="MP3 or M4A, up to 4 MB. OGG doesn't play on iPhones.">
          <input
            type="file"
            accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/ogg"
            className="block w-full text-sm file:mr-4 file:min-h-10 file:rounded-lg file:border-0 file:bg-raised file:px-4 file:text-ink"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) run(async () => set({ musicUrl: await uploadMusic(file) }));
            }}
          />
        </Label>
      </div>
      {form.musicUrl && (
        <div className="flex flex-wrap items-center gap-3">
          <audio controls preload="none" src={form.musicUrl} className="h-10 max-w-full" />
          <Button variant="quiet" onClick={() => set({ musicUrl: "" })}>
            Remove music
          </Button>
        </div>
      )}
      <div className="flex items-center gap-3 border-t border-line pt-6">
        <Button
          variant="primary"
          disabled={pending}
          onClick={() =>
            run(async () => {
              unwrap(await saveBackground(id, form));
              onDone();
            })
          }
        >
          {pending ? "Working…" : "Save background"}
        </Button>
        <Button onClick={onDone}>Cancel</Button>
        <ErrorText error={error} />
      </div>
    </div>
  );
}

export function BackgroundManager({ backgrounds }: { backgrounds: BackgroundView[] }) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [query, setQuery] = useState("");
  const { pending, error, run } = useAsync();

  const q = query.trim().toLowerCase();
  const visible = q
    ? backgrounds.filter((b) => `${b.label} ${b.key} ${b.description}`.toLowerCase().includes(q))
    : backgrounds;

  return (
    <div className="space-y-8">
      {editing === "new" ? (
        <BackgroundForm initial={EMPTY} id={null} onDone={() => setEditing(null)} />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setEditing("new")}>
            Add background
          </Button>
          {backgrounds.length >= 6 && (
            <label className="min-w-0 flex-1 sm:max-w-xs">
              <span className="sr-only">Filter backgrounds</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter backgrounds…"
                className="field text-sm"
              />
            </label>
          )}
        </div>
      )}
      <ErrorText error={error} />
      {backgrounds.length === 0 && editing !== "new" ? (
        <div className="card px-6 py-12 text-center">
          <p className="font-medium">No backgrounds yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted">
            Add rooms, streets or battlefields with short descriptions. The AI switches scenes automatically as stories move.
          </p>
          <Button variant="secondary" className="mt-6" onClick={() => setEditing("new")}>
            Add your first background
          </Button>
        </div>
      ) : visible.length === 0 && editing !== "new" ? (
        <p className="py-6 text-sm text-muted">No backgrounds match “{query.trim()}”.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((b) =>
            editing === b.id ? (
              <li key={b.id} className="sm:col-span-2 lg:col-span-3">
                <BackgroundForm initial={b} id={b.id} onDone={() => setEditing(null)} />
              </li>
            ) : (
              <li key={b.id} className="card overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element -- user-supplied URLs */}
                <img src={b.imageUrl} alt="" className="aspect-video w-full object-cover" />
                <div className="p-4">
                  <p className="font-title text-xl font-semibold leading-tight">{b.label || b.key}</p>
                  <p className="mt-0.5 font-mono text-sm text-muted">{b.key}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{b.description}</p>
                  {b.musicUrl && <p className="mt-1 text-sm text-muted">♪ Has music</p>}
                  <div className="mt-4 flex gap-2">
                    <Button onClick={() => setEditing(b.id)}>Edit</Button>
                    <Button
                      variant="danger"
                      disabled={pending}
                      onClick={async () => {
                        const ok = await askConfirm({
                          title: "Delete background?",
                          body: `"${b.label || b.key}" will be removed from your backgrounds. This cannot be undone.`,
                          confirmLabel: "Delete background",
                          danger: true,
                        });
                        if (ok) run(async () => unwrap(await deleteBackground(b.id)));
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
