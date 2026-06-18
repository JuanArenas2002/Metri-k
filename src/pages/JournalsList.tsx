import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiX, FiBookOpen, FiFilter, FiSearch } from 'react-icons/fi';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Card,
  Input,
  Label,
  Button,
  Alert,
  EmptyState,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@juanarenas31/metrik-ui';
import RevistaDetail from '../components/sections/RevistaDetail';
import { RevistaSearchInput } from '../components/sections/RevistaSearchInput';
import { extractIssn } from '../utils/issn';
import RevistaAdvancedFilter from '../components/sections/RevistaAdvancedFilter';
import type { RevistaSearchItem } from '../types';

type Modo = 'buscar' | 'filtrar';

export default function JournalsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [modo, setModo] = useState<Modo>('buscar');

  const issnParam = searchParams.get('issn') ?? '';
  const anioParam = searchParams.get('anio');
  const anioValue = anioParam ? parseInt(anioParam, 10) : undefined;

  const [anioInput, setAnioInput] = useState(anioParam ?? '');
  const [noIssnItem, setNoIssnItem] = useState<RevistaSearchItem | null>(null);
  const [selectedTitle, setSelectedTitle] = useState('');
  const [searchKey, setSearchKey] = useState(0);

  useEffect(() => {
    setAnioInput(anioParam ?? '');
  }, [anioParam]);

  function handleSelect(revista: RevistaSearchItem) {
    const issn = extractIssn(revista);
    if (!issn) {
      setNoIssnItem(revista);
      setSelectedTitle(revista.titulo);
      setSearchParams({}, { replace: true });
      return;
    }
    setNoIssnItem(null);
    setSelectedTitle(revista.titulo);
    const params: Record<string, string> = { issn };
    const anioNum = parseInt(anioInput, 10);
    if (anioInput && !isNaN(anioNum)) params.anio = String(anioNum);
    setSearchParams(params, { replace: true });
  }

  function handleClear() {
    setAnioInput('');
    setNoIssnItem(null);
    setSelectedTitle('');
    setModo('buscar');
    setSearchKey((k) => k + 1);
    setSearchParams({}, { replace: true });
  }

  const breadcrumbChild =
    modo === 'filtrar' ? 'Filtro avanzado' :
    (issnParam || noIssnItem) ? (selectedTitle || issnParam || 'Revista') : null;

  return (
    <div className="space-y-6">
      {/* ── Breadcrumb ── */}
      {breadcrumbChild && (
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <button type="button" onClick={handleClear} className="hover:text-fg transition-colors">
                  Revistas
                </button>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="max-w-[420px] truncate">{breadcrumbChild}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      )}

      {/* ── Page header ── */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-primary to-primary-hover text-primary-fg shadow-md">
          <FiBookOpen size={18} />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg">Revistas</h1>
          <p className="text-sm mt-0.5 text-fg-muted">
            Busca revistas académicas y consulta sus métricas
          </p>
        </div>
      </div>

      {/* ── Mode tabs ── */}
      <Tabs value={modo} onValueChange={(v) => setModo(v as Modo)} className="space-y-6">
        <TabsList variant="pill">
          <TabsTrigger value="buscar" className="gap-1.5">
            <FiSearch size={13} />
            Buscar
          </TabsTrigger>
          <TabsTrigger value="filtrar" className="gap-1.5">
            <FiFilter size={13} />
            Filtro avanzado
          </TabsTrigger>
        </TabsList>

        {/* ── Buscar mode ── */}
        <TabsContent value="buscar" className="space-y-6">
          <div className="flex flex-col gap-3">
            <RevistaSearchInput key={searchKey} onSelect={handleSelect} />

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <Label htmlFor="anio-filtro" className="text-xs whitespace-nowrap text-fg-muted">
                  Año (opcional)
                </Label>
                <Input
                  id="anio-filtro"
                  type="number"
                  size="sm"
                  value={anioInput}
                  onChange={(e) => setAnioInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && issnParam) {
                      const params: Record<string, string> = { issn: issnParam };
                      const anioNum = parseInt(anioInput, 10);
                      if (anioInput && !isNaN(anioNum)) params.anio = String(anioNum);
                      setSearchParams(params, { replace: true });
                    }
                  }}
                  placeholder="ej. 2023"
                  min={1900}
                  max={new Date().getFullYear()}
                  className="w-28"
                />
              </div>

              {issnParam && (
                <Button variant="ghost" size="sm" onClick={handleClear} leftIcon={<FiX size={12} />}>
                  Limpiar
                </Button>
              )}
            </div>

            {noIssnItem && (
              <Alert tone="warning">
                Esta publicación no tiene ISSN registrado — no se pueden consultar métricas
              </Alert>
            )}
          </div>

          {issnParam ? (
            <div className="animate-fade-in">
              <RevistaDetail issn={issnParam} anio={anioValue} onTitleResolved={setSelectedTitle} />
            </div>
          ) : noIssnItem ? (
            <Card className="p-6 animate-fade-in">
              <h2 className="text-lg font-bold mb-3 text-fg">{noIssnItem.titulo}</h2>
              <div className="flex flex-col gap-1.5 text-sm text-fg-muted">
                {noIssnItem.editorial && (
                  <span>
                    <strong className="text-fg">Editorial:</strong> {noIssnItem.editorial}
                  </span>
                )}
                {noIssnItem.pais && (
                  <span>
                    <strong className="text-fg">País:</strong> {noIssnItem.pais}
                  </span>
                )}
                {noIssnItem.areas_tematicas && (
                  <span>
                    <strong className="text-fg">Áreas temáticas:</strong>{' '}
                    {Array.isArray(noIssnItem.areas_tematicas)
                      ? noIssnItem.areas_tematicas.join(', ')
                      : noIssnItem.areas_tematicas}
                  </span>
                )}
              </div>
              <p className="mt-4 text-xs text-warning">
                Sin ISSN registrado — no hay métricas disponibles para esta publicación.
              </p>
            </Card>
          ) : (
            <Card className="animate-fade-in">
              <EmptyState
                icon={<FiBookOpen size={28} />}
                title="Busca una revista"
                description="Busca por título o ISSN y selecciona una revista para ver sus métricas y cuartiles."
                className="py-20"
              />
            </Card>
          )}
        </TabsContent>

        {/* ── Filtro avanzado mode ── */}
        <TabsContent value="filtrar" className="animate-fade-in">
          <RevistaAdvancedFilter />
        </TabsContent>
      </Tabs>
    </div>
  );
}
