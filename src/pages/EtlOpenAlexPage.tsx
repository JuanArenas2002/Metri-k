import EtlPageTemplate from '../components/sections/EtlPageTemplate';
import { etlRevistasService } from '../services/etlRevistasService';

export default function EtlOpenAlexPage() {
  return (
    <EtlPageTemplate
      title="OpenAlex"
      icon="hub"
      iconGradient="bg-gradient-to-br from-teal-800 to-teal-950"
      source="OpenAlex API"
      format="API REST (cursor)"
      description='Extrae el catálogo completo de fuentes tipo "journal" desde la API pública de OpenAlex. No requiere ningún archivo — el ETL se conecta directamente a api.openalex.org usando paginación por cursor y descarga hasta agotar los resultados. Corre en segundo plano.'
      fileInfo="— (sin archivo, conexión directa a la API)"
      fileNote='OpenAlex es una base de datos bibliográfica de acceso abierto. La API es gratuita y no requiere autenticación, aunque si tienes API Key configurada en .env (OPENALEX_API_KEY) se usará automáticamente para aumentar el límite de peticiones.'
      columns={[
        { name: 'id', desc: 'Identificador OpenAlex (URL: https://openalex.org/S…)' },
        { name: 'issn_l', desc: 'ISSN enlazado (linking ISSN) — identificador principal' },
        { name: 'issn', desc: 'Lista de todos los ISSN asociados a la fuente' },
        { name: 'display_name', desc: 'Nombre de la revista tal como aparece en OpenAlex' },
        { name: 'type', desc: 'Tipo de fuente (siempre "journal" en esta extracción)' },
      ]}
      steps={[
        'No se requiere preparar ningún archivo previo.',
        'Asegurarse de que el servidor tenga acceso a internet y pueda alcanzar api.openalex.org.',
        '(Opcional) Configurar OPENALEX_API_KEY en el archivo .env para mayores límites de petición.',
        'Hacer clic en "Ejecutar ETL". El proceso itera por cursor y puede tardar varios minutos según el volumen.',
        'Al terminar aparece una notificación con el total de registros guardados y errores.',
      ]}
      executeFn={etlRevistasService.openalex}
    />
  );
}
