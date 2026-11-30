"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

const maxBytes = 8 * 1024 * 1024;
const acceptedTypes = "image/jpeg,image/png,image/webp";

type SelectedPhoto = { file: File; url: string; id: string };

export default function ReceiptCapture() {
  const [photo, setPhoto] = useState<SelectedPhoto>();
  const [accessKey, setAccessKey] = useState("");
  const [sending, setSending] = useState(false);
  const [savedId, setSavedId] = useState("");
  const [status, setStatus] = useState("awaiting_parser");
  const [error, setError] = useState("");
  const currentUrl = useRef<string | undefined>(undefined);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
  }, []);

  useEffect(() => {
    if (!savedId || !accessKey || status === "saved" || status === "failed") return;
    const apiUrl = process.env.NEXT_PUBLIC_TICKER_APP_URL?.replace(/\/$/, "");
    if (!apiUrl) return;

    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const response = await fetch(apiUrl + "/receipt-uploads/" + savedId, {
          headers: { Authorization: "Bearer " + accessKey },
          cache: "no-store",
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (response.status === 401 || response.status === 404) {
          setError("No pudimos consultar el estado de la carga.");
          setAccessKey("");
          return;
        }
        if (response.ok) {
          const result: { status: string } = await response.json();
          if (controller.signal.aborted) return;
          setStatus(result.status);
          if (result.status === "saved" || result.status === "failed") {
            setAccessKey("");
            return;
          }
        }
      } catch {
        if (controller.signal.aborted) return;
      }
      timer = setTimeout(refresh, 5000);
    }
    timer = setTimeout(refresh, 5000);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [savedId, accessKey, status]);

  function selectPhoto(file?: File) {
    if (!file) return;
    if (!acceptedTypes.split(",").includes(file.type) || file.size > maxBytes) {
      setError("Elegí una imagen JPEG, PNG o WebP de hasta 8 MB.");
      return;
    }
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    const url = URL.createObjectURL(file);
    currentUrl.current = url;
    setPhoto({ file, url, id: crypto.randomUUID() });
    setSavedId("");
    if (savedId) setAccessKey("");
    setError("");
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!photo || sending || savedId) return;
    const apiUrl = process.env.NEXT_PUBLIC_TICKER_APP_URL?.replace(/\/$/, "");
    if (!apiUrl) {
      setError("La carga de tickets no está configurada.");
      return;
    }

    const form = new FormData();
    form.append("photo", photo.file);
    setSending(true);
    setError("");

    try {
      const response = await fetch(apiUrl + "/receipt-uploads", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + accessKey,
          "Idempotency-Key": photo.id,
        },
        body: form,
      });
      if (!response.ok) {
        if (response.status === 401) {
          setError("La clave de acceso no es válida.");
        } else if (response.status === 503) {
          setError("La carga no está disponible en este momento. Intentá nuevamente.");
        } else {
          setError("No pudimos guardar la foto. Intentá nuevamente.");
        }
        return;
      }
      const result: { id: string; status: string } = await response.json();
      setSavedId(result.id);
      setStatus(result.status);
      if (result.status === "saved" || result.status === "failed") setAccessKey("");
    } catch {
      setError("No pudimos conectarnos. Intentá nuevamente.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={upload} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="grid min-h-64 place-items-center bg-stone-900 p-5 sm:min-h-80">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.url} alt="Vista previa del ticket" className="max-h-[28rem] w-auto max-w-full rounded-md object-contain" />
        ) : (
          <div className="grid min-h-48 w-48 place-items-center border border-dashed border-stone-400 text-center text-sm font-medium text-stone-300">
            Vista previa del ticket
          </div>
        )}
      </div>

      <input ref={camera} hidden type="file" accept={acceptedTypes} capture="environment"
        onChange={(event) => { selectPhoto(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
      <input ref={gallery} hidden type="file" accept={acceptedTypes}
        onChange={(event) => { selectPhoto(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />

      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" disabled={sending} onClick={() => camera.current?.click()}
            className="rounded-full bg-red-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            {photo ? "Tomar otra foto" : "Tomar foto"}
          </button>
          <button type="button" disabled={sending} onClick={() => gallery.current?.click()}
            className="rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold disabled:opacity-50">
            Elegir imagen
          </button>
        </div>

        {photo && !savedId && (
          <div className="flex flex-col gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:items-end">
            <label className="flex flex-1 flex-col gap-1.5 text-sm font-semibold">
              Clave de acceso
              <input type="password" required autoComplete="off" value={accessKey} disabled={sending}
                onChange={(event) => setAccessKey(event.target.value)}
                className="rounded-lg border border-stone-300 px-3 py-2.5 font-normal" />
            </label>
            <button type="submit" disabled={sending || !accessKey}
              className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
              {sending ? "Guardando…" : "Guardar foto"}
            </button>
          </div>
        )}

        {error && <p role="alert" className="text-sm font-semibold text-red-800">{error}</p>}
        {savedId && (
          <div role="status" className="rounded-lg bg-stone-100 px-4 py-3 text-sm">
            <p className="font-bold">
              {status === "saved" && "Datos del ticket guardados."}
              {status === "failed" && "No pudimos procesar el ticket."}
              {status === "processing" && "Procesando el ticket."}
              {(status === "awaiting_parser" || status === "uploading") &&
                "Foto guardada. Pendiente de procesamiento."}
            </p>
            <p className="mt-1 break-all text-stone-600">ID de carga {savedId}</p>
          </div>
        )}
      </div>
    </form>
  );
}
