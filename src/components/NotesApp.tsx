"use client";

import { useMemo, useRef, useState } from "react";
import { useNotes } from "@/hooks/useNotes";
import { useSync } from "@/hooks/useSync";
import { exportAll } from "@/lib/export";
import { IMPORT_ACCEPT, IMPORT_MAX_BYTES, parseImported, type NoteDraft } from "@/lib/import";
import { ExportMenu } from "./ExportMenu";
import { NoteEditor } from "./NoteEditor";
import { NoteList } from "./NoteList";
import { SyncMenu } from "./SyncMenu";

const VERSION = process.env.NEXT_PUBLIC_APP_VERSION;

export function NotesApp() {
  const { notes, loading, create, importNotes, update, remove, applyRemote } = useNotes();
  const sync = useSync(applyRemote);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const selected = notes.find((n) => n.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q),
    );
  }, [notes, query]);

  const handleNew = async () => {
    const note = await create();
    setSelectedId(note.id);
  };

  const fileInput = useRef<HTMLInputElement>(null);

  const handleImport = async (files: FileList | null) => {
    const picked = Array.from(files ?? []);
    if (fileInput.current) fileInput.current.value = ""; // allow picking the same file again
    if (picked.length === 0) return;
    const drafts: NoteDraft[] = [];
    const skipped: string[] = [];
    for (const f of picked) {
      if (f.size > IMPORT_MAX_BYTES) {
        skipped.push(f.name);
        continue;
      }
      try {
        drafts.push(parseImported(f.name, await f.text()));
      } catch {
        skipped.push(f.name);
      }
    }
    if (drafts.length > 0) {
      const created = await importNotes(drafts);
      setQuery("");
      setSelectedId(created.length === 1 ? created[0].id : null);
    }
    if (skipped.length > 0) {
      alert(`นำเข้าไม่ได้ (ไฟล์ใหญ่เกิน 2 MB หรืออ่านไม่ได้):\n${skipped.join("\n")}`);
    }
  };

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* List pane: full screen on mobile, sidebar on desktop */}
      <aside
        className={`${
          selected ? "hidden md:flex" : "flex"
        } w-full flex-col border-line md:w-80 md:border-r`}
      >
        <header className="flex items-center gap-2 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-2">
          <h1 className="flex-1 text-xl font-bold">My Story</h1>
          <input
            ref={fileInput}
            type="file"
            accept={IMPORT_ACCEPT}
            multiple
            hidden
            onChange={(e) => handleImport(e.target.files)}
          />
          <button type="button" className="btn min-h-10" onClick={() => fileInput.current?.click()}>
            นำเข้า
          </button>
          <ExportMenu
            label="ส่งออกทั้งหมด"
            disabled={notes.length === 0}
            onExport={(f) => exportAll(notes, f)}
          />
        </header>
        <div className="px-4 pb-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหา…"
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <p className="p-6 text-center text-sm text-muted">กำลังโหลด…</p>
          ) : (
            <NoteList notes={filtered} selectedId={selectedId} onSelect={setSelectedId} />
          )}
        </div>
        <footer className="flex items-center gap-2 px-2 py-1 pb-[max(env(safe-area-inset-bottom),0.25rem)] text-[11px] text-muted">
          <SyncMenu
            status={sync.status}
            email={sync.email}
            notice={sync.linkError}
            onDismissNotice={sync.dismissLinkError}
            onSignIn={sync.signIn}
            onSignOut={sync.signOut}
            onSyncNow={sync.syncNow}
          />
          <span className="px-2">v{VERSION}</span>
        </footer>
      </aside>

      {/* Editor pane */}
      <main className={`${selected ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}>
        {selected ? (
          <NoteEditor
            key={selected.id}
            note={selected}
            onChange={(patch) => update(selected.id, patch)}
            onDelete={() => {
              remove(selected.id);
              setSelectedId(null);
            }}
            onBack={() => setSelectedId(null)}
          />
        ) : (
          <div className="m-auto text-center text-muted">
            <p>เลือกบันทึก หรือเริ่มเขียนเรื่องใหม่</p>
          </div>
        )}
      </main>

      {/* Floating "new note" button – thumb-friendly on mobile */}
      <button
        type="button"
        onClick={handleNew}
        aria-label="บันทึกใหม่"
        className={`${
          selected ? "hidden md:flex" : "flex"
        } fixed right-5 bottom-[max(env(safe-area-inset-bottom),1.25rem)] h-14 w-14 items-center justify-center rounded-full bg-accent text-3xl text-white shadow-lg active:scale-95 md:bottom-6 md:left-[17rem] md:right-auto md:h-12 md:w-12`}
      >
        +
      </button>
    </div>
  );
}
