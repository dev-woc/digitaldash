"use client";

import { useActionState } from "react";
import type { Post } from "@/lib/types";

export type FormState = { error?: string; fieldErrors?: Record<string, string> };

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const inputCls =
  "w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 placeholder:text-gray-500";

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-gray-200">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-gray-400">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function PostForm({
  action,
  post,
  submitLabel = "Save",
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  post?: Post;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  const fe = state.fieldErrors ?? {};
  const describe = (id: string) =>
    [`${id}-hint`, fe[id] ? `${id}-error` : null].filter(Boolean).join(" ");

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div role="alert" className="rounded-lg border border-red-800 bg-red-950/50 p-3 text-sm text-red-200">
          {state.error}
        </div>
      ) : null}

      <Field id="type" label="Type" error={fe.type}>
        <select
          id="type"
          name="type"
          defaultValue={post?.type ?? "embed"}
          aria-invalid={fe.type ? true : undefined}
          className={inputCls}
        >
          <option value="embed">Video (embed)</option>
          <option value="link">Link</option>
          <option value="writeup">Write-up</option>
        </select>
      </Field>

      <Field id="title" label="Title" error={fe.title}>
        <input
          id="title"
          name="title"
          type="text"
          required
          maxLength={200}
          defaultValue={post?.title ?? ""}
          aria-invalid={fe.title ? true : undefined}
          aria-describedby={fe.title ? "title-error" : undefined}
          className={inputCls}
        />
      </Field>

      <Field
        id="url"
        label="URL"
        hint="Required for video and link posts. Video posts accept YouTube or TikTok URLs."
        error={fe.url}
      >
        <input
          id="url"
          name="url"
          type="url"
          defaultValue={post?.url ?? ""}
          aria-invalid={fe.url ? true : undefined}
          aria-describedby={describe("url")}
          className={inputCls}
        />
      </Field>

      <Field
        id="body"
        label="Body"
        hint="Markdown supported. Required for write-ups (max 5000 characters)."
        error={fe.body}
      >
        <textarea
          id="body"
          name="body"
          rows={10}
          maxLength={5000}
          defaultValue={post?.body ?? ""}
          aria-invalid={fe.body ? true : undefined}
          aria-describedby={describe("body")}
          className={inputCls}
        />
      </Field>

      <Field
        id="tags"
        label="Tags"
        hint="Comma-separated, up to 10."
        error={fe.tags}
      >
        <input
          id="tags"
          name="tags"
          type="text"
          defaultValue={post?.tags.join(", ") ?? ""}
          aria-invalid={fe.tags ? true : undefined}
          aria-describedby={describe("tags")}
          className={inputCls}
        />
      </Field>

      <Field
        id="published_at"
        label="Published at"
        hint="Optional. Defaults to now."
        error={fe.published_at}
      >
        <input
          id="published_at"
          name="published_at"
          type="datetime-local"
          defaultValue={post ? toLocalInput(post.published_at) : ""}
          aria-invalid={fe.published_at ? true : undefined}
          aria-describedby={describe("published_at")}
          className={inputCls}
        />
      </Field>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-sky-400 disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </button>
        <a href="/admin" className="text-sm text-gray-400 underline hover:text-gray-200">
          Cancel
        </a>
      </div>
    </form>
  );
}
