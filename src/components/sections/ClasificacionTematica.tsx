import { useMemo, useState } from 'react';
import { FiSearch, FiChevronDown } from 'react-icons/fi';
import { useClasificacionQsAsjc } from '../../hooks/useClasificacionQsAsjc';
import { useCascadaFiltrada } from '../../hooks/useCascadaFiltrada';
import type { ClasificacionSeleccion, QsBroadArea, QsSubject, AsjcCode } from '../../types';

const SECTION_LABEL: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: '#94A3B8',
  display: 'block',
  marginBottom: 6,
};

const INPUT_STYLE: React.CSSProperties = {
  background: 'rgba(255,255,255,0.9)',
  border: '1.5px solid rgba(203,213,225,0.6)',
  color: '#0F172A',
  borderRadius: 8,
  padding: '6px 10px',
  fontSize: 13,
  width: '100%',
  outline: 'none',
  boxSizing: 'border-box',
};

interface ClasificacionTematicaProps {
  seleccion: ClasificacionSeleccion;
  onToggleBroad: (id: number) => void;
  onToggleSubject: (id: number) => void;
  onToggleAsjc: (code: string) => void;
  onLimpiar: () => void;
}

export function ClasificacionTematica({
  seleccion,
  onToggleBroad,
  onToggleSubject,
  onToggleAsjc,
  onLimpiar,
}: ClasificacionTematicaProps) {
  const { broads, subjects, asjcCodes, isLoading, error } = useClasificacionQsAsjc();
  const [broadBusqueda, setBroadBusqueda] = useState('');
  const [subjectBusqueda, setSubjectBusqueda] = useState('');
  const [asjcBusqueda, setAsjcBusqueda] = useState('');
  const [expandedSection, setExpandedSection] = useState<'broad' | 'subject' | 'asjc' | null>(null);

  const cascada = useCascadaFiltrada(seleccion, broads, subjects, asjcCodes);

  // Filtrar visualmente según búsqueda (sin cambiar estado)
  const broadsFiltrados = useMemo(
    () => broads.filter(b => b.nombre.toLowerCase().includes(broadBusqueda.toLowerCase())),
    [broads, broadBusqueda]
  );

  const subjectsFiltrados = useMemo(
    () =>
      cascada.subjectsDisponibles.filter(s =>
        s.nombre.toLowerCase().includes(subjectBusqueda.toLowerCase())
      ),
    [cascada.subjectsDisponibles, subjectBusqueda]
  );

  const asjcFiltrados = useMemo(
    () =>
      cascada.asjcDisponibles
        .sort((a, b) => a.asjc_code.localeCompare(b.asjc_code))
        .filter(a => a.nombre.toLowerCase().includes(asjcBusqueda.toLowerCase())),
    [cascada.asjcDisponibles, asjcBusqueda]
  );

  const hasSeleccion = seleccion.broadIds.length > 0 || seleccion.subjectIds.length > 0 || seleccion.asjcCodes.length > 0;
  const disabledSubjects = seleccion.broadIds.length === 0;
  const disabledAsjc = seleccion.subjectIds.length === 0;

  if (isLoading) {
    return (
      <div style={{ marginBottom: 20 }}>
        <span style={SECTION_LABEL}>Clasificación temática</span>
        <p style={{ fontSize: 12, color: '#94A3B8' }}>Cargando categorías...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ marginBottom: 20 }}>
        <span style={SECTION_LABEL}>Clasificación temática</span>
        <p style={{ fontSize: 12, color: '#DC2626' }}>
          Error al cargar: {error}
        </p>
      </div>
    );
  }

  // Estilos para los botones de dropdown
  const DROPDOWN_HEADER: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '8px 10px',
    background: 'none',
    border: '1.5px solid rgba(203,213,225,0.4)',
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };

  const DROPDOWN_HEADER_EXPANDED: React.CSSProperties = {
    ...DROPDOWN_HEADER,
    background: 'rgba(59,130,246,0.05)',
    borderColor: 'rgba(59,130,246,0.3)',
    color: '#1E40AF',
  };

  const SECTION_CONTAINER: React.CSSProperties = {
    marginBottom: 8,
  };

  const DROPDOWN_CONTENT: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    maxHeight: 280,
    overflowY: 'auto',
    marginTop: 8,
    paddingLeft: 4,
  };

  const toggleSection = (section: 'broad' | 'subject' | 'asjc') => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={SECTION_LABEL}>
          Clasificación temática
          {hasSeleccion && (
            <span style={{ marginLeft: 4, color: '#3B82F6' }}>
              ({seleccion.asjcCodes.length > 0
                ? `${seleccion.asjcCodes.length} ASJC`
                : seleccion.subjectIds.length > 0
                  ? `${seleccion.subjectIds.length} subjects`
                  : `${seleccion.broadIds.length} broads`})
            </span>
          )}
        </span>
        {hasSeleccion && (
          <button
            onClick={onLimpiar}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 11,
              color: '#94A3B8',
              cursor: 'pointer',
              textDecoration: 'underline',
              padding: 0,
            }}
          >
            Limpiar
          </button>
        )}
      </div>

      {/* QS Broad Faculty Area */}
      <div style={SECTION_CONTAINER}>
        <button
          onClick={() => toggleSection('broad')}
          style={expandedSection === 'broad' ? DROPDOWN_HEADER_EXPANDED : DROPDOWN_HEADER}
          onMouseEnter={(e) => {
            if (expandedSection !== 'broad') {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(203,213,225,0.6)';
            }
          }}
          onMouseLeave={(e) => {
            if (expandedSection !== 'broad') {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(203,213,225,0.4)';
            }
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span>
              QS Broad
              {seleccion.broadIds.length > 0 && (
                <span style={{ marginLeft: 6, color: '#3B82F6', fontWeight: 700 }}>
                  ({seleccion.broadIds.length})
                </span>
              )}
            </span>
            <FiChevronDown
              size={14}
              style={{
                transform: expandedSection === 'broad' ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
                flexShrink: 0,
              }}
            />
          </div>
        </button>

        {expandedSection === 'broad' && (
          <div style={DROPDOWN_CONTENT}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {broadsFiltrados.length === 0 ? (
                <span style={{ fontSize: 11, color: '#94A3B8', padding: '4px 6px' }}>Sin resultados</span>
              ) : (
                broadsFiltrados.map(broad => {
                  const checked = seleccion.broadIds.includes(broad.id);
                  return (
                    <label
                      key={broad.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 11,
                        cursor: 'pointer',
                        padding: '4px 6px',
                        borderRadius: 6,
                        color: checked ? '#1E40AF' : '#475569',
                        background: checked ? 'rgba(59,130,246,0.06)' : 'transparent',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleBroad(broad.id)}
                        style={{ accentColor: '#3B82F6', flexShrink: 0 }}
                      />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {broad.nombre}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* QS Subject Area */}
      <div style={SECTION_CONTAINER}>
        <button
          onClick={() => !disabledSubjects && toggleSection('subject')}
          style={{
            ...(expandedSection === 'subject' ? DROPDOWN_HEADER_EXPANDED : DROPDOWN_HEADER),
            opacity: disabledSubjects ? 0.5 : 1,
            cursor: disabledSubjects ? 'not-allowed' : 'pointer',
          }}
          onMouseEnter={(e) => {
            if (!disabledSubjects && expandedSection !== 'subject') {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(203,213,225,0.6)';
            }
          }}
          onMouseLeave={(e) => {
            if (!disabledSubjects && expandedSection !== 'subject') {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(203,213,225,0.4)';
            }
          }}
          disabled={disabledSubjects}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span>
              QS Subject
              {seleccion.subjectIds.length > 0 && (
                <span style={{ marginLeft: 6, color: '#3B82F6', fontWeight: 700 }}>
                  ({seleccion.subjectIds.length})
                </span>
              )}
            </span>
            <FiChevronDown
              size={14}
              style={{
                transform: expandedSection === 'subject' ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
                flexShrink: 0,
              }}
            />
          </div>
        </button>

        {expandedSection === 'subject' && !disabledSubjects && (
          <div style={DROPDOWN_CONTENT}>
            {cascada.subjectsDisponibles.length > 8 && (
              <div style={{ position: 'relative', marginBottom: 4 }}>
                <FiSearch size={11} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={subjectBusqueda}
                  onChange={e => setSubjectBusqueda(e.target.value)}
                  style={{ ...INPUT_STYLE, paddingLeft: 26, fontSize: 11 }}
                />
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {subjectsFiltrados.length === 0 ? (
                <span style={{ fontSize: 11, color: '#94A3B8', padding: '4px 6px' }}>Sin resultados</span>
              ) : (
                subjectsFiltrados.map(subject => {
                  const checked = seleccion.subjectIds.includes(subject.id);
                  return (
                    <label
                      key={subject.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 11,
                        cursor: 'pointer',
                        padding: '4px 6px',
                        borderRadius: 6,
                        color: checked ? '#1E40AF' : '#475569',
                        background: checked ? 'rgba(59,130,246,0.06)' : 'transparent',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleSubject(subject.id)}
                        style={{ accentColor: '#3B82F6', flexShrink: 0 }}
                      />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {subject.nombre}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        )}

        {disabledSubjects && expandedSection !== 'subject' && (
          <p style={{ fontSize: 10, color: '#94A3B8', marginTop: 6, fontStyle: 'italic', padding: '0 6px' }}>
            Selecciona QS Broad para desbloquear
          </p>
        )}
      </div>

      {/* ASJC Subject Area */}
      <div style={SECTION_CONTAINER}>
        <button
          onClick={() => !disabledAsjc && toggleSection('asjc')}
          style={{
            ...(expandedSection === 'asjc' ? DROPDOWN_HEADER_EXPANDED : DROPDOWN_HEADER),
            opacity: disabledAsjc ? 0.5 : 1,
            cursor: disabledAsjc ? 'not-allowed' : 'pointer',
          }}
          onMouseEnter={(e) => {
            if (!disabledAsjc && expandedSection !== 'asjc') {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(203,213,225,0.6)';
            }
          }}
          onMouseLeave={(e) => {
            if (!disabledAsjc && expandedSection !== 'asjc') {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(203,213,225,0.4)';
            }
          }}
          disabled={disabledAsjc}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span>
              ASJC Subject
              {seleccion.asjcCodes.length > 0 && (
                <span style={{ marginLeft: 6, color: '#3B82F6', fontWeight: 700 }}>
                  ({seleccion.asjcCodes.length})
                </span>
              )}
            </span>
            <FiChevronDown
              size={14}
              style={{
                transform: expandedSection === 'asjc' ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
                flexShrink: 0,
              }}
            />
          </div>
        </button>

        {expandedSection === 'asjc' && !disabledAsjc && (
          <div style={DROPDOWN_CONTENT}>
            {cascada.asjcDisponibles.length > 8 && (
              <div style={{ position: 'relative', marginBottom: 4 }}>
                <FiSearch size={11} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={asjcBusqueda}
                  onChange={e => setAsjcBusqueda(e.target.value)}
                  style={{ ...INPUT_STYLE, paddingLeft: 26, fontSize: 11 }}
                />
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {asjcFiltrados.length === 0 ? (
                <span style={{ fontSize: 11, color: '#94A3B8', padding: '4px 6px' }}>Sin resultados</span>
              ) : (
                asjcFiltrados.map(asjc => {
                  const checked = seleccion.asjcCodes.includes(asjc.asjc_code);
                  return (
                    <label
                      key={asjc.asjc_code}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 11,
                        cursor: 'pointer',
                        padding: '4px 6px',
                        borderRadius: 6,
                        color: checked ? '#1E40AF' : '#475569',
                        background: checked ? 'rgba(59,130,246,0.06)' : 'transparent',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleAsjc(asjc.asjc_code)}
                        style={{ accentColor: '#3B82F6', flexShrink: 0 }}
                      />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 10 }}>
                        <strong>{asjc.asjc_code}</strong> {asjc.nombre}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
        )}

        {disabledAsjc && expandedSection !== 'asjc' && (
          <p style={{ fontSize: 10, color: '#94A3B8', marginTop: 6, fontStyle: 'italic', padding: '0 6px' }}>
            Selecciona QS Subject para desbloquear
          </p>
        )}
      </div>
    </div>
  );
}
