# 🚀 Quick Start - Métri-K Dashboard

Guía rápida para empezar a usar Métri-K en 5 minutos.

## ⚡ Setup Inicial

```bash
# 1. Instalar dependencias
pnpm install

# 2. Iniciar servidor de desarrollo
pnpm run dev

# 3. Abrir en navegador
# http://localhost:5173
```

## 📊 Ver el Dashboard Completo

El dashboard ya está funcional con datos de prueba. Solo abre `http://localhost:5173` y verás:

- Sidebar con navegación
- Header con búsqueda
- Grupo de investigación (Nefrología)
- KPIs principales
- Gráficos de barras y líneas
- Objetivos sostenibles (ODS)

## 🎨 Usar Componentes Individuales

### Tarjeta de Métrica
```tsx
import { MetricCard } from './components';

<MetricCard 
  label="Total Productos"
  value={450}
  icon="inventory_2"
  period="Últ. 5 años"
  variant="large"
/>
```

### Badge/Etiqueta
```tsx
import { Badge } from './components';

<Badge 
  text="Investigación Clínica"
  variant="default"
  icon="science"
/>
```

### Gráfico de Barras
```tsx
import { BarChart } from './components';

<BarChart
  title="Producción Científica"
  subtitle="Por tipología"
  data={[
    { label: 'Artículos', value: 148, gradient: { from: '#8E2DE2', to: '#4A00E0' } },
    { label: 'Patentes', value: 37, gradient: { from: '#FF512F', to: '#DD2476' } }
  ]}
  dateRange="2018 - 2025"
/>
```

## 🔌 Integrar con tu API

### Paso 1: Actualizar Hook
```typescript
// En src/hooks/useDashboardData.ts

const fetchGroup = useCallback(async (groupId: string) => {
  const response = await fetch(`https://tu-api.com/api/groups/${groupId}`);
  const data = await response.json();
  setGroup(data);
}, []);
```

### Paso 2: Llamar en el Dashboard
```typescript
// En src/pages/GroupsDashboard.tsx

useEffect(() => {
  const groupId = 'CO0060942'; // O desde params
  fetchDashboardData(groupId);
}, []);
```

Ver [`API_INTEGRATION_GUIDE.md`](./API_INTEGRATION_GUIDE.md) para más detalles.

## 📝 Usar Datos de Prueba

Para desarrollo sin API:

```tsx
import { mockResearchGroup, mockResearchers } from './mockData';

// En tu componente
<GroupHeaderSection
  group={mockResearchGroup}
  researchers={mockResearchers}
/>
```

## 🎯 Ejemplos Comunes

### Renderizar con Datos de Prueba
```tsx
import GroupsDashboard from './pages/GroupsDashboard';
import { mockDashboardData } from './mockData';

// Modificar GroupsDashboard para usar mockData:
// const { group = mockDashboardData.group } = useDashboardData();
```

### Mostrar Loading State
```tsx
<GroupHeaderSection
  group={group}
  researchers={researchers}
  isLoading={isLoading}
/>

// El componente muestra skeleton loaders automáticamente
```

### Manejar Errores
```tsx
if (error) {
  return <div className="bg-red-100 p-4">Error: {error}</div>;
}
```

## 📦 Estructura de Componentes

```
Componentes Disponibles:
├── Sidebar              // Navegación
├── Header               // Barra superior
├── MetricCard           // Tarjetas de números
├── Badge                // Etiquetas
├── GroupHeaderSection   // Info del grupo
├── MetricsSection       // KPIs
├── BarChart            // Gráfico barras
├── LineChart           // Gráfico líneas
└── ODSSection          // Objetivos sostenibles
```

## 🔧 Comandos Útiles

```bash
# Desarrollo
pnpm run dev

# Build producción
pnpm run build

# Preview build
pnpm run preview

# Lint código
pnpm run lint

# Clean (borrar node_modules)
pnpm install
```

## 🎨 Personalizar Colores

En `src/constants/index.ts`:
```typescript
export const COLORS = {
  PRIMARY: '#002442',
  SECONDARY: '#496177',
  // ... más colores
}
```

## 📱 Responsive

El dashboard es completamente responsive:
- Desktop: 3 columnas
- Tablet: 2 columnas  
- Mobile: 1 columna

No necesitas hacer nada, Tailwind maneja todo.

## 🆘 Solución de Problemas

### "Module not found"
```bash
# Limpiar y reinstalar
pnpm install
```

### "Datos no aparecen"
1. Verifica que `isLoading={false}` en componente
2. Usa `mockData` para testing
3. Revisa console del navegador (F12)

### "Estilos no se ven"
1. Asegúrate que Tailwind CDN está en `index.html`
2. Tailwind requiere clases en templates

## 📚 Documentación Completa

- [`src/components/README.md`](./src/components/README.md) - Componentes
- [`API_INTEGRATION_GUIDE.md`](./API_INTEGRATION_GUIDE.md) - API
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) - Arquitectura

## 🔑 Puntos Clave

✅ **Ya está hecho:**
- Componentes desacoplados
- TypeScript completo
- Responsive design
- Loading/error states
- Preparado para API

⚠️ **Pendiente:**
- Conectar a API real
- Autenticación
- Estado global (Context/Redux)

## 💡 Tips Rápidos

1. **Usa TypeScript** - Los tipos te guiarán
2. **Importa desde `components/index.ts`** - Más limpio
3. **Usa `mockData`** - Para testing sin API
4. **Lee los comentarios JSDoc** - Cada componente está documentado

## 🚀 Próximo Paso

1. Conecta tu API en `useDashboardData.ts`
2. Reemplaza `mockData` con datos reales
3. ¡Listo!

---

**¿Necesitas ayuda? Ver documentación completa en [`ARCHITECTURE.md`](./ARCHITECTURE.md)**
