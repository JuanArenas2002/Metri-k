import EtlPageTemplate from '../components/sections/EtlPageTemplate';
import { etlRevistasService } from '../services/etlRevistasService';

export default function EtlScimagoPage() {
  return (
    <EtlPageTemplate
      title="SCImago"
      icon="analytics"
      iconGradient="bg-gradient-to-br from-teal-700 to-teal-900"
      source="SCImago Journal Rankings"
      format="CSV (delimitador ;)"
      description="Importa los rankings e indicadores bibliométricos de SCImago Journal Rankings. Incluye cuartiles por categoría temática, SJR, H-index, volumen de documentos y tasas de citación. Se carga un archivo CSV por año."
      fileUpload
      acceptedFileTypes=".csv"
      downloadUrl="https://www.scimagojr.com/journalrank.php"
      downloadLabel="Descargar ranking SCImago (.csv)"
      columns={[
        { name: 'Rank', desc: 'Posición en el ranking SCImago del año' },
        { name: 'Sourceid', desc: 'Identificador único de la fuente' },
        { name: 'Title', desc: 'Título de la revista' },
        { name: 'Type', desc: 'Tipo de fuente (journal, book series, etc.)' },
        { name: 'Issn', desc: 'ISSN impreso y/o electrónico (separados por coma)' },
        { name: 'SJR', desc: 'SCImago Journal Rank — indicador de impacto y prestigio' },
        { name: 'SJR Best Quartile', desc: 'Cuartil más alto obtenido (Q1–Q4)' },
        { name: 'H index', desc: 'Índice H acumulado de la revista' },
        { name: 'Total Docs. (año)', desc: 'Total de documentos publicados en el año' },
        { name: 'Total Docs. (3years)', desc: 'Total de documentos en los últimos 3 años' },
        { name: 'Total Cites (3years)', desc: 'Total de citas recibidas en los últimos 3 años' },
        { name: 'Citations / Doc. (2years)', desc: 'Citas por documento en los últimos 2 años' },
        { name: 'Open Access', desc: 'Indica si la revista es de acceso abierto' },
        { name: 'Country / Region', desc: 'País y región de la editorial' },
        { name: 'Publisher', desc: 'Editorial responsable' },
        { name: 'Areas', desc: 'Áreas temáticas principales' },
        { name: 'Categories', desc: 'Categorías con cuartil asignado (formato: Nombre (Q1))' },
      ]}
      steps={[
        'Acceder a scimagojr.com y descargar el CSV del año que deseas importar desde la opción "Download data".',
        'Verificar que el delimitador sea punto y coma (;) y que la codificación sea UTF-8 o Latin-1.',
        'No renombrar el archivo — el servidor detecta el año a partir del nombre (ej. scimagojr_2026.csv). Si el nombre no contiene un año, el ETL rechazará el archivo.',
        'Seleccionar el archivo CSV usando el área de carga de la izquierda.',
        'Hacer clic en "Ejecutar ETL". Para cargar múltiples años, repetir el proceso con cada archivo.',
        'Al terminar aparece una notificación con el total de registros guardados y errores.',
      ]}
      executeFn={(file) => etlRevistasService.scimago(file!)}
    />
  );
}
