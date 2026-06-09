import EtlPageTemplate from '../components/sections/EtlPageTemplate';
import { etlRevistasService } from '../services/etlRevistasService';

export default function EtlDoajPage() {
  return (
    <EtlPageTemplate
      title="DOAJ"
      icon="lock_open"
      iconGradient="bg-gradient-to-br from-coral-300 to-coral-500"
      source="Directory of Open Access Journals"
      format="CSV (UTF-8 BOM)"
      description="Importa el directorio completo de revistas de acceso abierto del DOAJ. Incluye licencias Creative Commons, costos de publicación (APC), proceso de revisión por pares y metadatos básicos. Este ETL es sincrónico y devuelve el resultado al terminar."
      fileUpload
      acceptedFileTypes=".csv"
      downloadUrl="https://doaj.org/csv"
      downloadLabel="Descargar catálogo DOAJ (.csv)"
      columns={[
        { name: 'Journal title', desc: 'Título de la revista' },
        { name: 'Journal ISSN (print version)', desc: 'ISSN impreso' },
        { name: 'Journal EISSN (online version)', desc: 'ISSN electrónico' },
        { name: 'Publisher', desc: 'Editorial responsable' },
        { name: 'Country of publisher', desc: 'País de la editorial' },
        { name: 'Languages', desc: 'Idiomas en que acepta manuscritos' },
        { name: 'Subjects', desc: 'Materias temáticas asignadas' },
        { name: 'Journal license', desc: 'Tipo de licencia Creative Commons' },
        { name: 'APC', desc: 'Indica si cobra por publicar (Yes/No)' },
        { name: 'APC amount', desc: 'Monto máximo del APC' },
        { name: 'APC information URL', desc: 'URL con información sobre el APC' },
        { name: 'Review process', desc: 'Tipo de revisión por pares (blind, open, etc.)' },
        { name: 'Keywords', desc: 'Palabras clave de la revista' },
        { name: 'Added on Date', desc: 'Fecha de incorporación al DOAJ' },
        { name: 'Last updated Date', desc: 'Fecha de última actualización en DOAJ' },
        { name: 'URL in DOAJ', desc: 'URL del perfil en DOAJ (de donde se extrae el doaj_id)' },
      ]}
      steps={[
        'Acceder a doaj.org/csv y descargar el CSV completo de todas las revistas.',
        'Subir el archivo tal como fue descargado, sin renombrarlo. El CSV de DOAJ viene en UTF-8 con BOM, que es la codificación esperada por el sistema.',
        'Seleccionar el archivo CSV usando el área de carga de la izquierda.',
        'Hacer clic en "Ejecutar ETL". Este proceso es sincrónico y devuelve el resultado inmediatamente.',
      ]}
      executeFn={(file) => etlRevistasService.doaj(file!)}
    />
  );
}
