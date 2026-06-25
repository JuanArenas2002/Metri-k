import React from 'react';
import { Button, Input, Checkbox, ChipSelector, Switch, Spinner, Alert, Badge, Separator } from '@juanarenas31/metrik-ui';
import { Combobox } from '@juanarenas31/metrik-ui/command';
import type { FiltrosCliente, GrafoFocusMode, SubtipoInstKey } from '../../types/grafo';
import type { CatalogoState } from '../../hooks/useGrafoCatalogos';

interface Props {
  mode: GrafoFocusMode;
  onModeChange: (m: GrafoFocusMode) => void;
  institucionValue: string;
  grupoValue: string;
  onSelectInstitucion: (value: string) => void;
  onSelectGrupo: (value: string) => void;
  institucionesCat: CatalogoState;
  gruposCat: CatalogoState;
  filtros: FiltrosCliente;
  onFiltrosChange: (f: FiltrosCliente) => void;
  clasifDisponibles: string[];
  counts: { instituciones: number; grupos: number; relaciones: number };
  onLimpiar: () => void;
}

const SUBTIPOS_INST: { key: SubtipoInstKey; label: string }[] = [
  { key: 'empresa', label: 'Empresa' },
  { key: 'institucion', label: 'Institución' },
  { key: 'sin_clasificar', label: 'Sin clasificar' },
];

const MODOS: { value: GrafoFocusMode; label: string }[] = [
  { value: 'todo', label: 'Todo' },
  { value: 'institucion', label: 'Por institución' },
  { value: 'grupo', label: 'Por grupo' },
];

/** Fila de checkbox con etiqueta accesible. */
function CheckRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-[13px] text-fg-muted cursor-pointer select-none">
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(v === true)} />
      {label}
    </label>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] uppercase tracking-wider font-medium text-fg-subtle">{children}</span>
  );
}

/**
 * Panel de filtros del grafo institución–grupo.
 * Modo de foco (refetchea) + filtros de cliente (AND, sin refetch).
 */
const GrafoFiltrosPanel: React.FC<Props> = ({
  mode,
  onModeChange,
  institucionValue,
  grupoValue,
  onSelectInstitucion,
  onSelectGrupo,
  institucionesCat,
  gruposCat,
  filtros,
  onFiltrosChange,
  clasifDisponibles,
  counts,
  onLimpiar,
}) => {
  const set = (patch: Partial<FiltrosCliente>) => onFiltrosChange({ ...filtros, ...patch });

  return (
    <div className="flex flex-col gap-5">
      {/* Modo de foco */}
      <div className="flex flex-col gap-2">
        <SectionTitle>Modo de foco</SectionTitle>
        <div className="inline-flex flex-wrap gap-1">
          {MODOS.map((m) => (
            <Button
              key={m.value}
              size="sm"
              variant={mode === m.value ? 'primary' : 'outline'}
              onClick={() => onModeChange(m.value)}
            >
              {m.label}
            </Button>
          ))}
        </div>

        {mode === 'institucion' && (
          <ComboField
            cat={institucionesCat}
            value={institucionValue}
            onChange={onSelectInstitucion}
            placeholder="Selecciona una institución"
            searchPlaceholder="Buscar institución…"
          />
        )}
        {mode === 'grupo' && (
          <ComboField
            cat={gruposCat}
            value={grupoValue}
            onChange={onSelectGrupo}
            placeholder="Selecciona un grupo"
            searchPlaceholder="Buscar grupo…"
          />
        )}
      </div>

      <Separator />

      {/* Búsqueda por nombre */}
      <div className="flex flex-col gap-2">
        <SectionTitle>Buscar por nombre</SectionTitle>
        <Input
          value={filtros.busqueda}
          onChange={(e) => set({ busqueda: e.target.value })}
          placeholder="Filtrar nodos por nombre…"
        />
      </div>

      {/* Tipo de nodo */}
      <div className="flex flex-col gap-2">
        <SectionTitle>Tipo de nodo</SectionTitle>
        <CheckRow
          id="f-inst"
          label="Instituciones"
          checked={filtros.tiposNodo.institucion}
          onChange={(v) => set({ tiposNodo: { ...filtros.tiposNodo, institucion: v } })}
        />
        <CheckRow
          id="f-grupo"
          label="Grupos"
          checked={filtros.tiposNodo.grupo}
          onChange={(v) => set({ tiposNodo: { ...filtros.tiposNodo, grupo: v } })}
        />
      </div>

      {/* Subtipo institución */}
      <div className="flex flex-col gap-2">
        <SectionTitle>Subtipo de institución</SectionTitle>
        {SUBTIPOS_INST.map((s) => (
          <CheckRow
            key={s.key}
            id={`f-st-${s.key}`}
            label={s.label}
            checked={filtros.subtiposInst[s.key]}
            onChange={(v) => set({ subtiposInst: { ...filtros.subtiposInst, [s.key]: v } })}
          />
        ))}
      </div>

      {/* Clasificación de grupo */}
      <div className="flex flex-col gap-2">
        <SectionTitle>Clasificación de grupo</SectionTitle>
        {clasifDisponibles.length > 0 ? (
          <ChipSelector
            options={clasifDisponibles.map((c) => ({ value: c, label: c }))}
            value={filtros.clasifGrupo}
            onValueChange={(v) => set({ clasifGrupo: v })}
            allowEmpty
          />
        ) : (
          <span className="text-[12px] text-fg-subtle">Sin clasificaciones en el grafo actual.</span>
        )}
      </div>

      {/* Solo avaladas */}
      <label htmlFor="gfp-avaladas" className="flex items-center justify-between gap-2 text-[13px] text-fg-muted cursor-pointer select-none">
        Solo relaciones avaladas
        <Switch
          id="gfp-avaladas"
          checked={filtros.soloAvaladas}
          onCheckedChange={(v) => set({ soloAvaladas: v })}
        />
      </label>

      <Separator />

      {/* Contador + limpiar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-fg-muted">
          <Badge tone="neutral">{counts.instituciones} instituciones</Badge>
          <Badge tone="neutral">{counts.grupos} grupos</Badge>
          <Badge tone="neutral">{counts.relaciones} relaciones</Badge>
        </div>
        <Button variant="outline" size="sm" onClick={onLimpiar} className="self-start">
          Limpiar filtros
        </Button>
      </div>
    </div>
  );
};

/** Combobox con estados de carga/error del catálogo. */
function ComboField({
  cat,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
}: {
  cat: CatalogoState;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  searchPlaceholder: string;
}) {
  if (cat.error) return <Alert tone="danger">{cat.error}</Alert>;
  if (cat.isLoading) {
    return (
      <div className="flex items-center gap-2 text-[13px] text-fg-muted">
        <Spinner /> Cargando catálogo…
      </div>
    );
  }
  return (
    <Combobox
      options={cat.options}
      value={value}
      onValueChange={onChange}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      emptyText="Sin resultados"
      className="w-full min-w-0 max-w-full overflow-hidden whitespace-nowrap"
    />
  );
}

export default GrafoFiltrosPanel;
