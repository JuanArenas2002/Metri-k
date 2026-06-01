import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock axios.create antes de importar el módulo. Tanto api.ts como historial.ts
// dependen del mismo cliente; devolvemos la misma instancia para todas las
// llamadas a axios.create() del proceso.

const getMock = vi.fn();
const postMock = vi.fn();

vi.mock('axios', () => {
  const instance = {
    get: (...args: unknown[]) => getMock(...args),
    post: (...args: unknown[]) => postMock(...args),
    interceptors: { response: { use: vi.fn() } },
  };
  return {
    default: {
      create: vi.fn(() => instance),
      isCancel: vi.fn(() => false),
    },
  };
});

import { historial } from './historial';

describe('historial service', () => {
  beforeEach(() => {
    getMock.mockReset();
    postMock.mockReset();
  });

  it('getConvocatorias llama a /gruplac/convocatorias', async () => {
    const fake = [{ id: 1, numero: 901, anio: 2023, nombre: 'Convocatoria 901 (2023)' }];
    getMock.mockResolvedValueOnce({ data: fake });

    const res = await historial.getConvocatorias();

    expect(getMock).toHaveBeenCalledTimes(1);
    expect(getMock).toHaveBeenCalledWith('/gruplac/convocatorias');
    expect(res).toEqual(fake);
  });

  it('getHistorial llama a /gruplac/historial', async () => {
    const fake = [
      {
        grupo_id: 1,
        cod_minciencias: 'COL0000001',
        nro_gruplac: 'GRP-0001',
        grupo: 'Grupo Demo',
        convocatoria_id: 1,
        numero: 901,
        anio: 2023,
        convocatoria: 'Convocatoria 901 (2023)',
        categoria: 'A1',
      },
    ];
    getMock.mockResolvedValueOnce({ data: fake });

    const res = await historial.getHistorial();

    expect(getMock).toHaveBeenCalledTimes(1);
    expect(getMock).toHaveBeenCalledWith('/gruplac/historial');
    expect(res).toEqual(fake);
  });
});
