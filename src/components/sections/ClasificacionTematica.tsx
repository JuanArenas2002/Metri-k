import { useMemo, useState } from 'react';
import { FiSearch, FiChevronDown } from 'react-icons/fi';
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  Checkbox,
  Input,
  Button,
  Badge,
} from '@juanarenas31/metrik-ui';
import { useClasificacionQsAsjc } from '../../hooks/useClasificacionQsAsjc';
import { useCascadaFiltrada } from '../../hooks/useCascadaFiltrada';
import type { ClasificacionSeleccion } from '../../types';

const sectionLabel = 'block text-2xs font-bold uppercase tracking-wider text-fg-muted mb-1.5';

interface ClasificacionTematicaProps {
  seleccion: ClasificacionSeleccion;
  onToggleBroad: (id: number) => void;
  onToggleSubject: (id: number) => void;
  onToggleAsjc: (code: string) => void;
  onLimpiar: () => void;
}

// ── Fila de checkbox reutilizable ──────────────────────────────────────────────
function CheckRow({
  id,
  checked,
  onToggle,
  children,
}: {
  id: string;
  checked: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className={`flex items-center gap-2 text-xs cursor-pointer px-1.5 py-1 rounded-md transition-colors ${
        checked ? 'text-primary bg-primary/5' : 'text-fg-muted hover:bg-surface-muted'
      }`}
    >
      <Checkbox id={id} checked={checked} onCheckedChange={onToggle} className="flex-shrink-0" />
      <span className="truncate">{children}</span>
    </label>
  );
}

// ── Header de sección colapsable ───────────────────────────────────────────────
function SectionTrigger({
  title,
  count,
  disabled,
}: {
  title: string;
  count: number;
  disabled?: boolean;
}) {
  return (
    <CollapsibleTrigger
      disabled={disabled}
      className="group flex items-center justify-between w-full px-2.5 py-2 rounded-lg border border-border text-xs font-semibold text-fg-muted transition-colors hover:border-fg-muted/40 data-[state=open]:bg-primary/5 data-[state=open]:border-primary/30 data-[state=open]:text-primary disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <span>
        {title}
        {count > 0 && <span className="ml-1.5 text-primary font-bold">({count})</span>}
      </span>
      <FiChevronDown size={14} className="flex-shrink-0 transition-transform group-data-[state=open]:rotate-180" />
    </CollapsibleTrigger>
  );
}

export function ClasificacionTematica({
  seleccion,
  onToggleBroad,
  onToggleSubject,
  onToggleAsjc,
  onLimpiar,
}: ClasificacionTematicaProps) {
  const { broads, subjects, asjcCodes, isLoading, error } = useClasificacionQsAsjc();
  const [subjectBusqueda, setSubjectBusqueda] = useState('');
  const [asjcBusqueda, setAsjcBusqueda] = useState('');

  const cascada = useCascadaFiltrada(seleccion, broads, subjects, asjcCodes);

  const subjectsFiltrados = useMemo(
    () => cascada.subjectsDisponibles.filter((s) => s.nombre.toLowerCase().includes(subjectBusqueda.toLowerCase())),
    [cascada.subjectsDisponibles, subjectBusqueda],
  );

  const asjcFiltrados = useMemo(
    () =>
      cascada.asjcDisponibles
        .sort((a, b) => a.asjc_code.localeCompare(b.asjc_code))
        .filter((a) => a.nombre.toLowerCase().includes(asjcBusqueda.toLowerCase())),
    [cascada.asjcDisponibles, asjcBusqueda],
  );

  const hasSeleccion =
    seleccion.broadIds.length > 0 || seleccion.subjectIds.length > 0 || seleccion.asjcCodes.length > 0;
  const disabledSubjects = seleccion.broadIds.length === 0;
  const disabledAsjc = seleccion.subjectIds.length === 0;

  if (isLoading) {
    return (
      <div className="mb-5">
        <span className={sectionLabel}>Clasificación temática</span>
        <p className="text-xs text-fg-muted">Cargando categorías...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-5">
        <span className={sectionLabel}>Clasificación temática</span>
        <p className="text-xs text-danger">Error al cargar: {error}</p>
      </div>
    );
  }

  const seleccionResumen =
    seleccion.asjcCodes.length > 0
      ? `${seleccion.asjcCodes.length} ASJC`
      : seleccion.subjectIds.length > 0
      ? `${seleccion.subjectIds.length} subjects`
      : `${seleccion.broadIds.length} broads`;

  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-3">
        <span className={`${sectionLabel} mb-0`}>
          Clasificación temática
          {hasSeleccion && <span className="ml-1 text-primary normal-case">({seleccionResumen})</span>}
        </span>
        {hasSeleccion && (
          <Button variant="link" size="sm" onClick={onLimpiar} className="h-auto p-0 text-fg-muted">
            Limpiar
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-2">
        {/* QS Broad */}
        <Collapsible>
          <SectionTrigger title="QS Broad" count={seleccion.broadIds.length} />
          <CollapsibleContent className="pl-1 pt-2">
            <div className="flex flex-col gap-1.5 max-h-[280px] overflow-y-auto">
              {broads.length === 0 ? (
                <span className="text-xs text-fg-muted px-1.5 py-1">Sin resultados</span>
              ) : (
                broads.map((broad) => (
                  <CheckRow
                    key={broad.id}
                    id={`broad-${broad.id}`}
                    checked={seleccion.broadIds.includes(broad.id)}
                    onToggle={() => onToggleBroad(broad.id)}
                  >
                    {broad.nombre}
                  </CheckRow>
                ))
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* QS Subject */}
        <div>
          <Collapsible disabled={disabledSubjects}>
            <SectionTrigger title="QS Subject" count={seleccion.subjectIds.length} disabled={disabledSubjects} />
            <CollapsibleContent className="pl-1 pt-2">
              {cascada.subjectsDisponibles.length > 8 && (
                <div className="relative mb-2">
                  <FiSearch size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none" />
                  <Input
                    type="text"
                    size="sm"
                    placeholder="Buscar..."
                    value={subjectBusqueda}
                    onChange={(e) => setSubjectBusqueda(e.target.value)}
                    className="pl-7 text-xs"
                  />
                </div>
              )}
              <div className="flex flex-col gap-1 max-h-[280px] overflow-y-auto">
                {subjectsFiltrados.length === 0 ? (
                  <span className="text-xs text-fg-muted px-1.5 py-1">Sin resultados</span>
                ) : (
                  subjectsFiltrados.map((subject) => (
                    <CheckRow
                      key={subject.id}
                      id={`subject-${subject.id}`}
                      checked={seleccion.subjectIds.includes(subject.id)}
                      onToggle={() => onToggleSubject(subject.id)}
                    >
                      {subject.nombre}
                    </CheckRow>
                  ))
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
          {disabledSubjects && (
            <p className="text-2xs text-fg-muted mt-1.5 italic px-1.5">Selecciona QS Broad para desbloquear</p>
          )}
        </div>

        {/* ASJC Subject */}
        <div>
          <Collapsible disabled={disabledAsjc}>
            <SectionTrigger title="ASJC Subject" count={seleccion.asjcCodes.length} disabled={disabledAsjc} />
            <CollapsibleContent className="pl-1 pt-2">
              {cascada.asjcDisponibles.length > 8 && (
                <div className="relative mb-2">
                  <FiSearch size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-fg-muted pointer-events-none" />
                  <Input
                    type="text"
                    size="sm"
                    placeholder="Buscar..."
                    value={asjcBusqueda}
                    onChange={(e) => setAsjcBusqueda(e.target.value)}
                    className="pl-7 text-xs"
                  />
                </div>
              )}
              <div className="flex flex-col gap-1 max-h-[280px] overflow-y-auto">
                {asjcFiltrados.length === 0 ? (
                  <span className="text-xs text-fg-muted px-1.5 py-1">Sin resultados</span>
                ) : (
                  asjcFiltrados.map((asjc) => (
                    <CheckRow
                      key={asjc.asjc_code}
                      id={`asjc-${asjc.asjc_code}`}
                      checked={seleccion.asjcCodes.includes(asjc.asjc_code)}
                      onToggle={() => onToggleAsjc(asjc.asjc_code)}
                    >
                      <Badge tone="neutral" size="sm" className="mr-1 font-mono">
                        {asjc.asjc_code}
                      </Badge>
                      {asjc.nombre}
                    </CheckRow>
                  ))
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
          {disabledAsjc && (
            <p className="text-2xs text-fg-muted mt-1.5 italic px-1.5">Selecciona QS Subject para desbloquear</p>
          )}
        </div>
      </div>
    </div>
  );
}
