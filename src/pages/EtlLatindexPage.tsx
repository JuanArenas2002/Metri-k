import EtlPageTemplate from '../components/sections/EtlPageTemplate';
import { etlRevistasService } from '../services/etlRevistasService';

export default function EtlLatindexPage() {
  return (
    <EtlPageTemplate
      title="Latindex"
      icon="menu_book"
      iconGradient="bg-gradient-to-br from-accent to-accent-hover"
      source="Latindex"
      format="Excel (.xlsx)"
      description="Carga el catálogo de Latindex con metadatos editoriales, criterios de calidad y datos de indización para revistas latinoamericanas y españolas. El archivo fue obtenido mediante scraping — Latindex no ofrece descarga directa del catálogo."
      fileUpload
      acceptedFileTypes=".xlsx"
      columns={[
        { name: 'ISSN:', desc: 'ISSN de búsqueda y registro principal' },
        { name: 'Folio:', desc: 'Número de folio en el catálogo Latindex' },
        { name: 'Título clave:', desc: 'Título normalizado de la publicación' },
        { name: 'Título abreviado:', desc: 'Abreviatura del título' },
        { name: 'País:', desc: 'País de registro' },
        { name: 'Situación:', desc: 'Estado actual de la publicación (vigente, suspendida…)' },
        { name: 'Año de inicio / Año de término:', desc: 'Rango de vigencia de la revista' },
        { name: 'Frecuencia:', desc: 'Periodicidad de publicación' },
        { name: 'Idioma:', desc: 'Idioma(s) de publicación' },
        { name: 'Tema / Subtema:', desc: 'Clasificación temática de Latindex' },
        { name: 'Organismo responsable:', desc: 'Institución o entidad editora' },
        { name: 'Editorial:', desc: 'Nombre de la editorial' },
        { name: 'Ciudad / Estado:', desc: 'Ubicación geográfica de la editorial' },
        { name: 'Indizaciones:', desc: 'Listado de índices donde está registrada (DOAJ, Scopus, SciELO…)' },
        { name: 'Revista arbitrada:', desc: 'Indica si tiene proceso de evaluación por pares' },
        { name: 'Revista de acceso abierto:', desc: 'Indica si es de acceso abierto' },
        { name: 'Derechos de uso:', desc: 'Tipo de licencia o derechos de uso' },
        { name: 'Fecha de ingreso / modificación:', desc: 'Fechas de registro y última actualización en Latindex' },
      ]}
      steps={[
        'Obtener el archivo Excel del catálogo Latindex — generado previamente mediante scraping de latindex.org.',
        'Verificar que la hoja activa contenga las columnas con dos puntos al final (ej. "ISSN:", "País:").',
        'Seleccionar el archivo usando el área de carga de la izquierda.',
        'Hacer clic en "Ejecutar ETL". El proceso corre en segundo plano y al terminar aparece una notificación con el resultado.',
      ]}
      executeFn={(file) => etlRevistasService.latindex(file!)}
    />
  );
}
