import { useMemo } from 'react';
import type { QsBroadArea, QsSubject, AsjcCode, ClasificacionSeleccion } from '../types';

/**
 * Resultado derivado de la cascada: subjects y ASJC disponibles según la selección,
 * y el parámetro a enviar al backend (solo el nivel más fino).
 */
export interface CascadaDerivada {
  subjectsDisponibles: QsSubject[];
  asjcDisponibles: AsjcCode[];
  paramAEnviar: { key: 'qs_broad' | 'qs_subject' | 'asjc_code'; value: string } | null;
}

/**
 * Hook para derivar el estado de la cascada:
 * - Filtra subjects disponibles según broads seleccionados
 * - Filtra ASJC disponibles según subjects seleccionados
 * - Calcula el parámetro a enviar (solo el nivel más fino)
 * - Invalida (filtra) los hijos que ya no apliquen bajo la nueva selección
 */
export function useCascadaFiltrada(
  seleccion: ClasificacionSeleccion,
  allBroads: QsBroadArea[],
  allSubjects: QsSubject[],
  allAsjc: AsjcCode[],
  onInvalidateSubjects?: (nuevos: number[]) => void,
  onInvalidateAsjc?: (nuevos: string[]) => void
): CascadaDerivada {
  return useMemo(() => {
    const { broadIds, subjectIds, asjcCodes } = seleccion;

    // Nivel 2: subjects disponibles según los broads seleccionados
    let subjectsDisponibles: QsSubject[] = [];
    if (broadIds.length > 0) {
      // UNION de todos los subjects cuyas referencias broads incluyen alguno de los broadIds seleccionados
      const subjectSet = new Set<number>();
      const broadIdSet = new Set(broadIds);
      for (const subject of allSubjects) {
        for (const broad of subject.broads) {
          if (broadIdSet.has(broad.id)) {
            subjectSet.add(subject.id);
            break;
          }
        }
      }
      subjectsDisponibles = allSubjects.filter(s => subjectSet.has(s.id));
    }

    // Si la selección de broads cambió, filtrar los subjectIds seleccionados
    // Conservar solo los que siguen siendo válidos (están en subjectsDisponibles)
    const subjectIdsValidos = subjectIds.filter(sid =>
      subjectsDisponibles.some(s => s.id === sid)
    );
    if (subjectIdsValidos.length < subjectIds.length) {
      onInvalidateSubjects?.(subjectIdsValidos);
    }

    // Nivel 3: ASJC disponibles según los subjects seleccionados
    let asjcDisponibles: AsjcCode[] = [];
    if (subjectIdsValidos.length > 0) {
      // UNION: todos los ASJC cuyas referencias qs_subjects incluyen alguno de los seleccionados
      const asjcSet = new Set<string>();
      const subjectIdValidoSet = new Set(subjectIdsValidos);
      for (const asjc of allAsjc) {
        for (const subj of asjc.qs_subjects) {
          if (subjectIdValidoSet.has(subj.id)) {
            asjcSet.add(asjc.asjc_code);
            break;
          }
        }
      }
      asjcDisponibles = allAsjc.filter(a => asjcSet.has(a.asjc_code));
    }

    // Si la selección de subjects cambió, filtrar los asjcCodes seleccionados
    const asjcCodesValidos = asjcCodes.filter(code =>
      asjcDisponibles.some(a => a.asjc_code === code)
    );
    if (asjcCodesValidos.length < asjcCodes.length) {
      onInvalidateAsjc?.(asjcCodesValidos);
    }

    // Calcular el parámetro a enviar (solo el más fino)
    let paramAEnviar: { key: 'qs_broad' | 'qs_subject' | 'asjc_code'; value: string } | null = null;
    if (asjcCodesValidos.length > 0) {
      paramAEnviar = { key: 'asjc_code', value: asjcCodesValidos.join(';') };
    } else if (subjectIdsValidos.length > 0) {
      paramAEnviar = { key: 'qs_subject', value: subjectIdsValidos.join(';') };
    } else if (broadIds.length > 0) {
      paramAEnviar = { key: 'qs_broad', value: broadIds.join(';') };
    }

    return {
      subjectsDisponibles,
      asjcDisponibles,
      paramAEnviar,
    };
  }, [seleccion, allBroads, allSubjects, allAsjc, onInvalidateSubjects, onInvalidateAsjc]);
}
