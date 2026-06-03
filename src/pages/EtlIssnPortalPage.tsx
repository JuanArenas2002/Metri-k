import EtlPageTemplate from '../components/sections/EtlPageTemplate';
import { etlRevistasService } from '../services/etlRevistasService';

export default function EtlIssnPortalPage() {
  return (
    <EtlPageTemplate
      title="Portal ISSN"
      icon="numbers"
      iconGradient="bg-gradient-to-br from-coral-600 to-coral-800"
      source="ISSN Portal (portal.issn.org)"
      format="API REST (scraping por ISSN)"
      description="Extrae los metadatos del Portal Internacional del ISSN para cada revista registrada en el sistema. No requiere archivo — el ETL itera sobre los ISSNs existentes y consulta el portal directamente para obtener título, editorial, país, formato y estado de la publicación."
      fileInfo="— (sin archivo, scraping directo al portal)"
      fileNote="El Portal ISSN es la autoridad internacional de registro de publicaciones en serie. La consulta se realiza por ISSN uno a uno, por lo que el proceso puede tardar un tiempo considerable dependiendo del volumen de revistas en el sistema."
      columns={[
        { name: 'issn', desc: 'ISSN consultado' },
        { name: 'title', desc: 'Título registrado en el Portal ISSN' },
        { name: 'issn_l', desc: 'ISSN de enlace (linking ISSN)' },
        { name: 'format', desc: 'Formato de la publicación (print, online, etc.)' },
        { name: 'country', desc: 'País de publicación' },
        { name: 'publisher', desc: 'Editorial registrada' },
        { name: 'status', desc: 'Estado de la publicación (activa, cancelada, etc.)' },
      ]}
      steps={[
        'No se requiere preparar ningún archivo previo.',
        'Verificar que el servidor tenga acceso a internet y pueda alcanzar portal.issn.org.',
        'Hacer clic en "Ejecutar ETL". El proceso itera sobre todos los ISSNs registrados y puede tardar varios minutos.',
        'Al terminar aparece una notificación con el total de registros guardados y errores.',
      ]}
      executeFn={etlRevistasService.issnPortal}
    />
  );
}
