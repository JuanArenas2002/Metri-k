import { describe, it, expect } from 'vitest';
import { asyncReducer, makeInitialState, type AsyncState } from './useAsync';

// Tipo de prueba: un dato simple para verificar transiciones.
type Data = { value: number };

const STALE: AsyncState<Data> = {
  data: { value: 1 },
  loading: false,
  error: 'old error',
  status: 'success',
};

describe('makeInitialState', () => {
  it('arranca idle cuando initialLoading=false', () => {
    expect(makeInitialState<Data>(null, false)).toEqual({
      data: null,
      loading: false,
      error: null,
      status: 'idle',
    });
  });

  it('arranca loading cuando initialLoading=true y respeta initialData', () => {
    expect(makeInitialState<Data>({ value: 9 }, true)).toEqual({
      data: { value: 9 },
      loading: true,
      error: null,
      status: 'loading',
    });
  });
});

describe('asyncReducer · start', () => {
  it('Stale-While-Revalidate: clearData=false conserva data y limpia error', () => {
    const next = asyncReducer(STALE, { type: 'start', clearData: false, initialData: null });
    expect(next).toEqual({ data: { value: 1 }, loading: true, error: null, status: 'loading' });
  });

  it('Strict Refresh: clearData=true restablece data a initialData', () => {
    const next = asyncReducer(STALE, { type: 'start', clearData: true, initialData: null });
    expect(next).toEqual({ data: null, loading: true, error: null, status: 'loading' });
  });

  it('Strict Refresh: clearData=true usa initialData no nula ([] u objeto)', () => {
    const empty: Data = { value: 0 };
    const next = asyncReducer(STALE, { type: 'start', clearData: true, initialData: empty });
    expect(next.data).toBe(empty);
  });
});

describe('asyncReducer · success', () => {
  it('fija data, limpia error y loading, status success', () => {
    const next = asyncReducer(
      { data: null, loading: true, error: 'x', status: 'loading' },
      { type: 'success', data: { value: 42 } },
    );
    expect(next).toEqual({ data: { value: 42 }, loading: false, error: null, status: 'success' });
  });
});

describe('asyncReducer · error', () => {
  it('Stale-While-Revalidate: clearData=false conserva data y fija error', () => {
    const loading: AsyncState<Data> = { data: { value: 1 }, loading: true, error: null, status: 'loading' };
    const next = asyncReducer(loading, { type: 'error', clearData: false, initialData: null, error: 'boom' });
    expect(next).toEqual({ data: { value: 1 }, loading: false, error: 'boom', status: 'error' });
  });

  it('Strict Refresh: clearData=true restablece data a initialData', () => {
    const loading: AsyncState<Data> = { data: { value: 1 }, loading: true, error: null, status: 'loading' };
    const next = asyncReducer(loading, { type: 'error', clearData: true, initialData: null, error: 'boom' });
    expect(next).toEqual({ data: null, loading: false, error: 'boom', status: 'error' });
  });
});

describe('asyncReducer · notFound', () => {
  it('limpia data a initialData, sin error, status notFound', () => {
    const next = asyncReducer(STALE, { type: 'notFound', initialData: null });
    expect(next).toEqual({ data: null, loading: false, error: null, status: 'notFound' });
  });
});

describe('asyncReducer · reset', () => {
  it('vuelve a idle con initialData', () => {
    const next = asyncReducer(STALE, { type: 'reset', initialData: null });
    expect(next).toEqual({ data: null, loading: false, error: null, status: 'idle' });
  });
});

describe('asyncReducer · inmutabilidad', () => {
  it('no muta el estado previo', () => {
    const frozen = Object.freeze({ ...STALE });
    expect(() => asyncReducer(frozen, { type: 'start', clearData: false, initialData: null })).not.toThrow();
  });
});
