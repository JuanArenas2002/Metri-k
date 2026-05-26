import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock axios.create antes de importar el módulo bajo test.
// Importante: el primer create() en api.ts crea axiosInstance, el segundo crea
// revistaAxiosInstance (el que usa exportarRevistasExcel). Para los dos
// devolvemos un instance con .get mockeable.

const getMock = vi.fn();

vi.mock('axios', () => {
  const instance = {
    get:        (...args: unknown[]) => getMock(...args),
    interceptors: { response: { use: vi.fn() } },
  };
  return {
    default: {
      create:   vi.fn(() => instance),
      isCancel: vi.fn(() => false),
    },
  };
});

import { api } from './api';

describe('api.exportarRevistasExcel', () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  it('llama a /revistas/filtrar/excel con responseType blob y devuelve el Blob', async () => {
    const fakeBlob = new Blob(['xlsx-bytes'], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    getMock.mockResolvedValueOnce({ data: fakeBlob });

    const blob = await api.exportarRevistasExcel({
      tipo: 'journal',
      open_access: true,
      pais: 'Colombia',
      apc_min: 100,
      apc_max: 500,
    });

    expect(getMock).toHaveBeenCalledTimes(1);
    const [url, options] = getMock.mock.calls[0] as [string, Record<string, unknown>];
    expect(url).toBe('/revistas/filtrar/excel');
    expect(options.responseType).toBe('blob');
    expect(options.timeout).toBeGreaterThanOrEqual(60_000);
    expect(options.params).toEqual({
      tipo: 'journal',
      open_access: true,
      pais: 'Colombia',
      apc_min: 100,
      apc_max: 500,
    });
    expect(blob).toBe(fakeBlob);
  });

  it('omite filtros vacíos / undefined / arrays vacíos', async () => {
    getMock.mockResolvedValueOnce({ data: new Blob() });

    await api.exportarRevistasExcel({
      tipo: '',
      pais: undefined,
      apc_min: 0,
      areas: [],
    });

    const [, options] = getMock.mock.calls[0] as [string, Record<string, unknown>];
    // tipo '' y pais undefined deben omitirse; apc_min 0 SÍ se envía (valor válido); areas [] se omite
    expect(options.params).toEqual({ apc_min: 0 });
  });

  it('serializa arrays a string separado por ";"', async () => {
    getMock.mockResolvedValueOnce({ data: new Blob() });

    await api.exportarRevistasExcel({ areas: [14, 4, 21] });

    const [, options] = getMock.mock.calls[0] as [string, Record<string, unknown>];
    expect(options.params).toEqual({ areas: '14;4;21' });
  });
});

describe('flujo de descarga (createObjectURL + click)', () => {
  let createObjectURLSpy: ReturnType<typeof vi.fn>;
  let revokeObjectURLSpy: ReturnType<typeof vi.fn>;
  let appendChildSpy: ReturnType<typeof vi.spyOn>;
  let removeChildSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    getMock.mockReset();
    createObjectURLSpy = vi.fn(() => 'blob://fake-url');
    revokeObjectURLSpy = vi.fn();
    // jsdom no implementa createObjectURL/revokeObjectURL
    (globalThis.URL as unknown as { createObjectURL: typeof createObjectURLSpy }).createObjectURL = createObjectURLSpy;
    (globalThis.URL as unknown as { revokeObjectURL: typeof revokeObjectURLSpy }).revokeObjectURL = revokeObjectURLSpy;
    appendChildSpy = vi.spyOn(document.body, 'appendChild');
    removeChildSpy = vi.spyOn(document.body, 'removeChild');
  });

  afterEach(() => {
    appendChildSpy.mockRestore();
    removeChildSpy.mockRestore();
  });

  it('dispara la descarga del .xlsx con el filename esperado', async () => {
    const fakeBlob = new Blob(['xlsx-bytes']);
    getMock.mockResolvedValueOnce({ data: fakeBlob });

    // Reproduce la lógica de descarga que vive en el hook (useRevistaFiltro.exportarExcel).
    const blob = await api.exportarRevistasExcel({ tipo: 'journal' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'revistas_filtradas.xlsx';
    document.body.appendChild(a);
    // mockImplementation evita que jsdom intente navegar al href del Blob
    const clickSpy = vi.spyOn(a, 'click').mockImplementation(() => {});
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    expect(createObjectURLSpy).toHaveBeenCalledWith(fakeBlob);
    expect(a.download).toBe('revistas_filtradas.xlsx');
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob://fake-url');
  });
});
