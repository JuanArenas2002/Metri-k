export const BASE_URL = 'http://localhost:8002';

export interface EtlResponse {
  mensaje?: string;
  status?: string;
  [key: string]: unknown;
}

async function post(endpoint: string, body?: FormData): Promise<EtlResponse> {
  const res = await fetch(`${BASE_URL}${endpoint}`, { method: 'POST', body });
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try { msg = (await res.json()).detail ?? msg; } catch { /* noop */ }
    throw new Error(msg);
  }
  return res.json();
}

async function postJson(endpoint: string, body: unknown): Promise<EtlResponse> {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let msg = `Error ${res.status}`;
    try { msg = (await res.json()).detail ?? msg; } catch { /* noop */ }
    throw new Error(msg);
  }
  return res.json();
}

function withFile(endpoint: string, file: File): Promise<EtlResponse> {
  const form = new FormData();
  form.append('file', file);
  return post(endpoint, form);
}

export const etlRevistasService = {
  scopus:   (file: File) => withFile('/etl/scopus-excel',   file),
  scimago:  (file: File) => withFile('/etl/scimago-excel',  file),
  latindex: (file: File) => withFile('/etl/latindex-excel', file),
  doaj:     (file: File) => withFile('/etl/doaj-excel',     file),
  openalex:    ()           => post('/etl/openalex'),
  issnPortal:      ()               => post('/etl/issn-portal'),
  scimagoScraper:  (issns: string[]) => postJson('/etl/scimago-scraper', { issns }),
};
