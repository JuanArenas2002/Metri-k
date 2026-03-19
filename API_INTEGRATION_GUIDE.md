# Guía de Integración con API - Metri-K

## 📋 Resumen

Este documento proporciona un paso a paso para integrar la aplicación Metri-K con una API backend.

## 🎯 Puntos de Integración

### 1. Hook: `useDashboardData` 

**Ubicación**: `src/hooks/useDashboardData.ts`

Este es el único lugar donde necesitas hacer cambios para conectar con tu API.

#### Métodos a Implementar

```typescript
// 1. Fetching Group Data
const fetchGroup = async (groupId: string) => {
  const response = await fetch(`/api/groups/${groupId}`);
  const data = await response.json();
  setGroup(data);
};

// 2. Fetching Researchers
const fetchResearchers = async (groupId: string) => {
  const response = await fetch(`/api/groups/${groupId}/researchers`);
  const data = await response.json();
  setResearchers(data);
};

// 3. Fetching Metrics
const fetchMetrics = async (groupId: string) => {
  const kpiResponse = await fetch(`/api/groups/${groupId}/metrics/kpi`);
  const kpiData = await kpiResponse.json();
  setKpiMetrics(kpiData);
  
  const secondaryResponse = await fetch(`/api/groups/${groupId}/metrics/secondary`);
  const secondaryData = await secondaryResponse.json();
  setSecondaryMetrics(secondaryData);
};

// 4. Fetching Chart Data
const fetchChartData = async (groupId: string) => {
  const productionResponse = await fetch(`/api/groups/${groupId}/charts/production`);
  const production = await productionResponse.json();
  setProductionData(production);
  
  const trajectoryResponse = await fetch(`/api/groups/${groupId}/charts/trajectory`);
  const trajectory = await trajectoryResponse.json();
  setTrajectoryData(trajectory);
};

// 5. Fetching ODS Data
const fetchODS = async (groupId: string) => {
  const response = await fetch(`/api/groups/${groupId}/ods`);
  const data = await response.json();
  setOdsData(data);
};
```

### 2. Página: `GroupsDashboard`

**Ubicación**: `src/pages/GroupsDashboard.tsx`

Aquí es donde llamas a los métodos de fetch cuando el componente se monta:

```typescript
useEffect(() => {
  const groupId = 'CO0060942'; // Obtén esto de params o props
  fetchDashboardData(groupId);
}, [groupId]);
```

## 🔌 Estructura de Endpoints Esperada

### Grupo de Investigación
```
GET /api/groups/{groupId}

Response:
{
  "id": "string",
  "name": "string",
  "code": "string",
  "leader": "string",
  "category": "string",
  "institution": "string",
  "location": "string",
  "center": "string",
  "createdDate": "string",
  "area": "string",
  "groupLACUrl": "string",
  "researchLines": ["string"]
}
```

### Investigadores
```
GET /api/groups/{groupId}/researchers

Response:
[
  {
    "id": "string",
    "name": "string",
    "specialty": "string",
    "hIndex": number,
    "profileImage": "string (opcional)"
  }
]
```

### Métricas KPI
```
GET /api/groups/{groupId}/metrics/kpi

Response:
[
  {
    "id": "string",
    "label": "string",
    "value": number,
    "icon": "string",
    "period": "string (opcional)",
    "trend": number (opcional)
  }
]
```

### Métricas Secundarias
```
GET /api/groups/{groupId}/metrics/secondary

Response:
[
  {
    "id": "string",
    "label": "string",
    "value": number,
    "icon": "string",
    "description": "string"
  }
]
```

### Datos de Producción (Gráfico de Barras)
```
GET /api/groups/{groupId}/charts/production

Response:
[
  {
    "label": "string",
    "value": number,
    "gradient": {
      "from": "color hex",
      "to": "color hex"
    }
  }
]
```

### Datos de Trayectoria (Gráfico de Líneas)
```
GET /api/groups/{groupId}/charts/trajectory

Response:
[
  {
    "year": "string",
    "category": "string",
    "value": number
  }
]
```

### Objetivos Sostenibles
```
GET /api/groups/{groupId}/ods

Response:
[
  {
    "id": "string",
    "code": number,
    "title": "string",
    "icon": "string (Material Symbol)",
    "color": "string (hex color)",
    "description": "string"
  }
]
```

## 🛠️ Pasos de Implementación

### Paso 1: Configurar la URL Base de la API

```typescript
// Crear src/config/api.ts
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

export default API_BASE_URL;
```

### Paso 2: Actualizar useDashboardData.ts

```typescript
import API_BASE_URL from '../config/api';

const fetchGroup = useCallback(async (groupId: string) => {
  setIsLoading(true);
  try {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}`);
    if (!response.ok) throw new Error('Failed to fetch group');
    const data = await response.json();
    setGroup(data);
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Error inesperado');
  } finally {
    setIsLoading(false);
  }
}, []);
```

### Paso 3: Manejo de Errores

```typescript
// En el componente
{error && (
  <div className="bg-error/10 text-error p-4 rounded">
    {error}
  </div>
)}
```

### Paso 4: Loading States

```typescript
// Los componentes ya tienen loading=true que muestra skeleton loaders
<GroupHeaderSection
  loading={isLoading}
  group={group}
  researchers={researchers}
/>
```

## 📊 Flujo de Datos

```
GroupsDashboard
    ├─ useDashboardData Hook
    │   ├─ fetchGroup()         → Group Data
    │   ├─ fetchResearchers()   → Researchers
    │   ├─ fetchMetrics()       → KPI + Secondary Metrics
    │   ├─ fetchChartData()     → Production + Trajectory
    │   └─ fetchODS()           → ODS Items
    │
    └─ Components
        ├─ GroupHeaderSection   (uses group, researchers)
        ├─ MetricsSection       (uses kpiMetrics, secondaryMetrics)
        ├─ BarChart            (uses productionData)
        ├─ LineChart           (uses trajectoryData)
        └─ ODSSection          (uses odsData)
```

## 🔐 Consideraciones de Seguridad

1. **Autenticación**: Agrega headers de autenticación
```typescript
const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`
};
```

2. **CORS**: Configura CORS en el backend
3. **Error Handling**: Siempre maneja errores de red
4. **Validación**: Valida datos recibidos

## 🧪 Testing

Para desarrollo sin backend, puedes usar los setters:

```typescript
const { setGroup, setResearchers } = useDashboardData();

// En un botón o useEffect
useEffect(() => {
  setGroup({
    id: '1',
    name: 'Test Group',
    // ... más datos
  });
}, []);
```

## 📈 Optimizaciones Recomendadas

1. **Caching**: Usa React Query o SWR
2. **Paginación**: Implementa lazy loading
3. **Debouncing**: Para búsquedas
4. **Memoization**: Usa useMemo/useCallback

```typescript
import { useQuery } from '@tanstack/react-query';

const { data: group, isLoading } = useQuery({
  queryKey: ['group', groupId],
  queryFn: () => fetchGroup(groupId)
});
```

## 📞 Soporte

Para integración personalizada, revisa:
- `/src/types/index.ts` - Estructuras de datos
- `/src/components/` - Documentación de cada componente
- `/src/hooks/useDashboardData.ts` - Hook con comentarios

---

**La aplicación está completamente preparada para integrarse con tu API backend.** 🚀
