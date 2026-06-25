import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  toast,
} from '@juanarenas31/metrik-ui';
import {
  FloatingInput,
  FloatingSelect,
  FloatingDatePicker,
} from '@juanarenas31/metrik-ui/calendar';
import { api } from '../../services/api';
import type { Centro, CentroInput } from '../../types';

/* ── fecha_creacion (YYYY-MM-DD) ↔ Date (local, sin desfase de zona) ──────── */
function ymdToDate(s: string): Date | undefined {
  if (!s) return undefined;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}
function dateToYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
const fechaLarga = (d: Date) =>
  d.toLocaleDateString('es', { day: '2-digit', month: 'long', year: 'numeric' });

interface CentroFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Centro a editar; null/undefined → crear. */
  centro?: Centro | null;
  /** Se llama tras crear/editar con éxito (para refrescar). */
  onSaved: () => void;
}

const EMPTY = {
  codigo: '',
  nombre: '',
  siglas: '',
  fecha_creacion: '',
  director: '',
  estado: 'activo',
};

const CentroFormDialog: React.FC<CentroFormDialogProps> = ({
  open,
  onOpenChange,
  centro,
  onSaved,
}) => {
  const isEdit = !!centro;
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);

  // Sincroniza el formulario al abrir / cambiar de centro.
  useEffect(() => {
    if (!open) return;
    setForm(
      centro
        ? {
            codigo: centro.codigo ?? '',
            nombre: centro.nombre ?? '',
            siglas: centro.siglas ?? '',
            fecha_creacion: centro.fecha_creacion ?? '',
            director: centro.director ?? '',
            estado: centro.estado ?? 'activo',
          }
        : { ...EMPTY },
    );
  }, [open, centro]);

  const set = (k: keyof typeof EMPTY, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const codigoValido = form.codigo.trim().length > 0;
  const nombreValido = form.nombre.trim().length > 0;
  const puedeGuardar = codigoValido && nombreValido && !saving;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!puedeGuardar) return;
    setSaving(true);

    const body: CentroInput = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      siglas: form.siglas.trim() || null,
      fecha_creacion: form.fecha_creacion || null,
      director: form.director.trim() || null,
      estado: form.estado,
    };

    try {
      if (isEdit && centro) {
        await api.updateCentro(centro.id, body);
        toast.success(`Centro "${body.nombre}" actualizado`);
      } else {
        await api.createCentro(body);
        toast.success(`Centro "${body.nombre}" creado`);
      }
      onOpenChange(false);
      onSaved();
    } catch (err) {
      const e2 = err as { response?: { status?: number; data?: { detail?: string } } };
      const status = e2.response?.status;
      if (status === 409) {
        toast.error('Ya existe un centro con ese código');
      } else if (status === 400) {
        toast.error(e2.response?.data?.detail ?? 'Datos inválidos');
      } else {
        toast.error(e2.response?.data?.detail ?? 'No se pudo guardar el centro');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar centro' : 'Nuevo centro'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Modifica los datos del centro.' : 'Registra un nuevo centro.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FloatingInput
              label="Código *"
              value={form.codigo}
              onChange={(e) => set('codigo', e.target.value)}
              autoFocus
            />
            <FloatingInput
              label="Siglas"
              value={form.siglas}
              onChange={(e) => set('siglas', e.target.value)}
            />
          </div>

          <FloatingInput
            label="Nombre *"
            value={form.nombre}
            onChange={(e) => set('nombre', e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FloatingDatePicker
              label="Fecha de creación"
              className="w-full"
              value={ymdToDate(form.fecha_creacion)}
              onValueChange={(d) => set('fecha_creacion', d ? dateToYmd(d) : '')}
              format={fechaLarga}
              fromYear={1970}
              toYear={new Date().getFullYear() + 1}
            />
            <FloatingSelect
              label="Estado"
              className="w-full"
              value={form.estado}
              onChange={(e) => set('estado', e.target.value)}
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </FloatingSelect>
          </div>

          <FloatingInput
            label="Director"
            value={form.director}
            onChange={(e) => set('director', e.target.value)}
          />

          <DialogFooter className="mt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={saving} disabled={!puedeGuardar}>
              {isEdit ? 'Guardar cambios' : 'Crear centro'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CentroFormDialog;
