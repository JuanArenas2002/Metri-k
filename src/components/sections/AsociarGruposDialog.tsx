import React, { useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Input,
  Button,
  Badge,
  Checkbox,
  Spinner,
  Alert,
  EmptyState,
  toast,
} from '@juanarenas31/metrik-ui';
import { api } from '../../services/api';

interface GrupoLite {
  id: number;
  nombre: string;
  cod_minciencias: string | null;
  nro_gruplac: string;
  clasificacion: string | null;
}

interface AsociarGruposDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  centroId: number;
  /** IDs internos de grupos ya asociados (se excluyen del selector). */
  yaAsociados: number[];
  onAsociado: () => void;
}

/**
 * Cuerpo del diálogo. Se monta sólo cuando el diálogo está abierto, de modo que
 * su estado (selección, búsqueda) arranca fresco en cada apertura sin necesidad
 * de resetearlo desde un efecto que reacciona a la prop `open`.
 */
interface AsociarGruposBodyProps {
  centroId: number;
  yaAsociados: number[];
  onAsociado: () => void;
  onClose: () => void;
}

const AsociarGruposBody: React.FC<AsociarGruposBodyProps> = ({
  centroId,
  yaAsociados,
  onAsociado,
  onClose,
}) => {
  const [grupos, setGrupos] = useState<GrupoLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getGrupalcGrupos()
      .then((data: GrupoLite[]) => {
        if (active) setGrupos(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setError('No se pudo cargar la lista de grupos');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const yaSet = useMemo(() => new Set(yaAsociados), [yaAsociados]);

  const disponibles = useMemo(
    () => grupos.filter((g) => !yaSet.has(g.id)),
    [grupos, yaSet],
  );

  const filtrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return disponibles;
    return disponibles.filter(
      (g) =>
        g.nombre.toLowerCase().includes(q) ||
        (g.cod_minciencias ?? g.nro_gruplac ?? '').toLowerCase().includes(q),
    );
  }, [disponibles, query]);

  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleAsociar = async () => {
    if (selected.size === 0) return;
    setSaving(true);
    const ids = Array.from(selected);
    try {
      const res = await api.asociarGruposCentro(centroId, ids);
      if (res.no_encontrados && res.no_encontrados.length > 0) {
        toast.warning(
          `${res.asociados} grupo(s) asociado(s). No se encontraron: ${res.no_encontrados.join(', ')}`,
        );
      } else {
        toast.success(`${res.asociados} grupo(s) asociado(s) al centro`);
      }
      onClose();
      onAsociado();
    } catch (err) {
      const e = err as { response?: { status?: number; data?: { detail?: string } } };
      if (e.response?.status === 404) toast.error('El centro no existe');
      else toast.error(e.response?.data?.detail ?? 'No se pudieron asociar los grupos');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Asociar grupos</DialogTitle>
        <DialogDescription>
          Selecciona uno o más grupos para asociarlos a este centro.
        </DialogDescription>
      </DialogHeader>

      <div className="mt-2 space-y-3">
          <Input
            type="text"
            size="sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar grupo por nombre o código…"
          />

          <div className="h-72 overflow-y-auto rounded-lg border border-border divide-y divide-border">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <Spinner size="lg" />
              </div>
            ) : error ? (
              <div className="p-3">
                <Alert tone="danger">{error}</Alert>
              </div>
            ) : filtrados.length === 0 ? (
              <EmptyState
                icon={<span className="material-symbols-outlined text-[24px]">groups</span>}
                title={disponibles.length === 0 ? 'Sin grupos por asociar' : 'Sin resultados'}
                description={
                  disponibles.length === 0
                    ? 'Todos los grupos ya están asociados a este centro.'
                    : 'Prueba con otro término de búsqueda.'
                }
                className="py-10"
              />
            ) : (
              filtrados.map((g) => {
                const checked = selected.has(g.id);
                return (
                  <label
                    key={g.id}
                    className="flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors hover:bg-surface-muted"
                  >
                    <Checkbox checked={checked} onCheckedChange={() => toggle(g.id)} className="flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-fg truncate">{g.nombre}</p>
                      <p className="text-[11px] font-mono text-fg-subtle tabular-nums truncate">
                        {g.cod_minciencias ?? g.nro_gruplac}
                      </p>
                    </div>
                    {g.clasificacion && (
                      <Badge tone="neutral" size="sm" className="flex-shrink-0">
                        {g.clasificacion}
                      </Badge>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </div>

      <DialogFooter className="mt-2">
        <Button variant="ghost" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button
          variant="primary"
          onClick={handleAsociar}
          loading={saving}
          disabled={selected.size === 0 || saving}
        >
          Asociar{selected.size > 0 ? ` (${selected.size})` : ''}
        </Button>
      </DialogFooter>
    </>
  );
};

const AsociarGruposDialog: React.FC<AsociarGruposDialogProps> = ({
  open,
  onOpenChange,
  centroId,
  yaAsociados,
  onAsociado,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-lg">
      {open && (
        <AsociarGruposBody
          centroId={centroId}
          yaAsociados={yaAsociados}
          onAsociado={onAsociado}
          onClose={() => onOpenChange(false)}
        />
      )}
    </DialogContent>
  </Dialog>
);

export default AsociarGruposDialog;
