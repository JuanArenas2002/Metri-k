import EtlPageTemplate from '../components/sections/EtlPageTemplate';
import { etlRevistasService } from '../services/etlRevistasService';

export default function EtlScopusPage() {
  return (
    <EtlPageTemplate
      title="Scopus"
      icon="table_chart"
      iconGradient="bg-gradient-to-br from-primary to-primary-hover"
      source="Elsevier · Scopus"
      format="Excel (.xlsx)"
      description="Carga el listado completo de fuentes Scopus con clasificación temática ASJC, tipo de fuente, cobertura temporal y metadatos editoriales. Incluye indicadores de acceso abierto y cobertura Medline."
      fileUpload
      acceptedFileTypes=".xlsx"
      downloadUrl="https://www.elsevier.com/products/scopus/content"
      downloadLabel="Descargar Scopus Sources (.xlsx)"
      columns={[
        { name: 'Sourcerecord ID', desc: 'Identificador único de la fuente en Scopus' },
        { name: 'Source Title', desc: 'Título completo de la revista' },
        { name: 'ISSN', desc: 'ISSN impreso' },
        { name: 'EISSN', desc: 'ISSN electrónico' },
        { name: 'Publisher', desc: 'Editorial responsable' },
        { name: 'Source Type', desc: 'Tipo de fuente (Journal, Book Series, etc.)' },
        { name: 'Active or Inactive', desc: 'Estado de indexación en Scopus' },
        { name: 'Coverage', desc: 'Cobertura temporal en Scopus' },
        { name: 'Open Access Status', desc: 'Estado de acceso abierto (Gold, Bronze, etc.)' },
        { name: 'Article Language', desc: 'Códigos ISO de idiomas de publicación' },
        { name: 'Medline-sourced Title', desc: 'Indica si la fuente proviene de Medline' },
        { name: 'Articles in Press', desc: 'Artículos en prensa incluidos' },
        { name: 'All Science Journal Classification Codes (ASJC)', desc: 'Códigos de clasificación temática ASJC' },
        { name: 'Top level (Life/Social/Physical/Health Sciences)', desc: 'Clasificación por área científica de alto nivel' },
        { name: '1100–3600 (subdisciplinas)', desc: '36 columnas de subáreas ASJC (Agricultural, Arts, Biochemistry…)' },
      ]}
      steps={[
        'Descargar el archivo "Scopus Sources" desde el portal de Scopus — sección "Source List" (acceso institucional requerido). Formato .xlsx.',
        'Subir el archivo tal como fue descargado, sin renombrarlo. El sistema detecta automáticamente la hoja correcta (cualquier hoja cuyo nombre empiece con "Scopus Sources").',
        'Seleccionar el archivo usando el área de carga de la izquierda.',
        'Hacer clic en "Ejecutar ETL". El proceso corre en segundo plano y puede tardar varios minutos.',
        'Al terminar aparece una notificación con el total de registros guardados y errores.',
      ]}
      executeFn={(file) => etlRevistasService.scopus(file!)}
    />
  );
}
