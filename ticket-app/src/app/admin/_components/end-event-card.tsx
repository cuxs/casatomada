"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCurrentEvent } from "./use-current-event";

export default function EndEventCard() {
  const { currentEvent, reload } = useCurrentEvent();
  const [open, setOpen] = useState(false);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [savingSoldOut, setSavingSoldOut] = useState(false);
  const [soldOutError, setSoldOutError] = useState<string | null>(null);

  if (!currentEvent) return null;

  async function toggleSoldOut() {
    if (!currentEvent) return;
    setSavingSoldOut(true);
    setSoldOutError(null);

    try {
      const res = await fetch(`/api/events/${currentEvent.id}/sold-out`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ soldOut: !currentEvent.soldOut }),
      });
      const data = await res.json();

      if (!res.ok) {
        setSoldOutError(data.error ?? "Ocurrió un error. Intentá de nuevo.");
        return;
      }

      await reload();
    } catch {
      setSoldOutError("No se pudo conectar con el servidor. Intentá de nuevo.");
    } finally {
      setSavingSoldOut(false);
    }
  }

  async function handleEnd() {
    if (!currentEvent) return;
    setEnding(true);
    setError(null);

    try {
      const res = await fetch(`/api/events/${currentEvent.id}/end`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Ocurrió un error. Intentá de nuevo.");
        setEnding(false);
        return;
      }

      setOpen(false);
      // Full reload (not just this card's local state) so the sidebar's
      // "Registrar compra" item picks up the now-ended event too.
      window.location.reload();
    } catch {
      setError("No se pudo conectar con el servidor. Intentá de nuevo.");
      setEnding(false);
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">
          {currentEvent.name}
        </p>
        <p className="text-xs text-gray-500 mt-0.5">
          {currentEvent.ended
            ? "Evento finalizado — sus entradas quedaron vencidas."
            : currentEvent.soldOut
              ? "Evento en curso — Sold Out"
              : "Evento en curso"}
        </p>
        {soldOutError && (
          <p className="text-xs text-red-600 mt-1">{soldOutError}</p>
        )}
      </div>

      {currentEvent.ended ? (
        <span className="shrink-0 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Finalizado
        </span>
      ) : (
        <div className="flex flex-wrap gap-2">
          {/* The landing only reflects the active event. */}
          {currentEvent.active && (
            <Button
              variant="outline"
              className="text-gray-700"
              onClick={toggleSoldOut}
              disabled={savingSoldOut}
            >
              {savingSoldOut
                ? "Guardando…"
                : currentEvent.soldOut
                  ? "Quitar Sold Out"
                  : "Marcar como Sold Out"}
            </Button>
          )}
          <Button
            variant="outline"
            className="shrink-0 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700"
            onClick={() => setOpen(true)}
          >
            Finalizar evento
          </Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              ¿Finalizar &quot;{currentEvent.name}&quot;?
            </DialogTitle>
            <DialogDescription>
              Todas las entradas de este evento quedarán marcadas como vencidas
              y no se van a poder registrar más ventas para él. Esta acción no
              se puede deshacer.
            </DialogDescription>
          </DialogHeader>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={ending}
              className="text-gray-700"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleEnd}
              disabled={ending}
              className="bg-red-700 hover:bg-red-600"
            >
              {ending ? "Finalizando…" : "Finalizar evento"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
