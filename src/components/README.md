# Arquitectura de Componentes - Metri-K Dashboard

## Estructura Desacoplada y Profesional

Este proyecto implementa una arquitectura moderna y escalable con React + TypeScript, diseñada para ser mantenible, reutilizable y fácil de integrar con APIs.

## 📁 Estructura de Carpetas

```
src/
├── components/               # Componentes reutilizables
│   ├── layout/              # Componentes de layout
│   │   ├── Sidebar.tsx      # Navegación lateral
│   │   ├── Header.tsx       # Barra superior
│   │   └── MainLayout.tsx   # Contenedor principal
│   ├── common/              # Componentes comunes
│   │   ├── MetricCard.tsx   # Tarjeta de métrica (adaptable)
│   │   └── Badge.tsx        # Etiqueta/Badge
│   └── sections/            # Componentes de secciones
│       ├── GroupHeaderSection.tsx   # Info del grupo
│       ├── MetricsSection.tsx       # KPIs
│       ├── BarChart.tsx            # Gráfico de barras
│       ├── LineChart.tsx           # Gráfico de líneas
│       └── ODSSection.tsx          # Objetivos sostenibles
├── pages/                   # Páginas principales
│   └── GroupsDashboard.tsx  # Dashboard principal
├── hooks/                   # Custom hooks
│   └── useDashboardData.ts  # Hook para datos del dashboard
├── types/                   # TypeScript tipos/interfaces
│   └── index.ts            # Definiciones de tipos
├── constants/               # Constantes y configuración
│   └── index.ts            # Iconos, items de menú, ODS
├── App.tsx                  # Componente raíz
├── main.tsx                # Punto de entrada
└── index.css               # Estilos globales
```

## 🔧 Características Clave

### 1. **Componentes Desacoplados**
- Cada componente es independiente y reutilizable
- Props tipadas con TypeScript
- Sin estado global (preparado para Context/Redux)
- Componentes puros y funcionales

### 2. **Arquitectura por Capas**
```
Presentación (Components)
        ↓
Lógica (Hooks)
        ↓
Datos (API endpoints)
```

### 3. **TypeScript para Type Safety**
- Interfaces completas para todos los tipos de datos
- Props tipadas en todos los componentes
- Detección de errores en tiempo de compilación

### 4. **Preparado para API**
El hook `useDashboardData` está diseñado para integrarse fácilmente con endpoints:

```typescript
// TODO: Reemplazar con endpoints reales
const response = await fetch(`/api/groups/${groupId}`);
const data = await response.json();
```

### 5. **Diseño Responsivo**
- Tailwind CSS para estilos
- Media queries incluidas
- Mobile-first approach

## 📦 Componentes Disponibles

### Layout Components
- **Sidebar**: Navegación lateral con collapse
- **Header**: Barra superior con búsqueda
- **MainLayout**: Contenedor principal

### Common Components
- **MetricCard**: Tarjeta adaptable (grande o pequeña)
- **Badge**: Etiqueta para categorías

### Section Components
- **GroupHeaderSection**: Información del grupo + investigadores
- **MetricsSection**: KPIs principales y secundarios
- **BarChart**: Gráfico de barras con gradientes
- **LineChart**: Gráfico de líneas SVG
- **ODSSection**: Objetivos de Desarrollo Sostenible

## 🎯 Cómo Usar

### Renderizar el Dashboard
```tsx
import GroupsDashboard from './pages/GroupsDashboard';

function App() {
  return <GroupsDashboard />;
}
```

### Usar el Hook de Datos
```tsx
import { useDashboardData } from './hooks/useDashboardData';

const { group, researchers, kpiMetrics, fetchDashboardData } = useDashboardData();

// En useEffect
useEffect(() => {
  fetchDashboardData('CO0060942');
}, []);
```

### Renderizar Componente Individual
```tsx
import MetricCard from './components/common/MetricCard';

<MetricCard
  label="Total de Productos"
  value={450}
  icon="inventory_2"
  period="Últ. 5 Años"
  variant="large"
/>
```

## 🔌 Integración con API

### Paso 1: Configurar Endpoints
En `src/hooks/useDashboardData.ts`, reemplaza los `TODO` con tus endpoints:

```typescript
const fetchGroup = useCallback(async (groupId: string) => {
  const response = await fetch(`/api/groups/${groupId}`);
  const data = await response.json();
  setGroup(data);
}, []);
```

### Paso 2: Usar en Componente
```tsx
useEffect(() => {
  if (groupId) {
    fetchDashboardData(groupId);
  }
}, [groupId, fetchDashboardData]);
```

### Paso 3: Pasar Props
Los dados fluyen automáticamente desde el hook a los componentes.

## 📊 Modelos de Datos (Types)

```typescript
interface ResearchGroup {
  id: string;
  name: string;
  code: string;
  leader: string;
  category: string;
  institution: string;
  location: string;
  center: string;
  createdDate: string;
  area: string;
  groupLACUrl: string;
  researchLines: string[];
}

interface KPIMetric {
  id: string;
  label: string;
  value: number;
  icon: string;
  period?: string;
  trend?: number;
}

interface Researcher {
  id: string;
  name: string;
  specialty: string;
  hIndex: number;
  profileImage?: string;
}
```

## 🎨 Sistema de Colores

```css
--color-primary: #002442 (Azul oscuro)
--color-secondary: #496177 (Gris azulado)
--color-tertiary: #311f00 (Marrón)
--color-error: #ba1a1a (Rojo)
--color-background: #F0F7FF (Fondo claro azulado)
--color-surface: #f8f9fa (Blanco roto)
```

## 🚀 Mejoras Futuras

- [ ] Estado global con Context API / Redux
- [ ] Autenticación y autorización
- [ ] Paginación en listas
- [ ] Filtros avanzados
- [ ] Exportación de datos
- [ ] Temas oscuro/claro
- [ ] Internacionalización (i18n)
- [ ] Analytics
- [ ] Pruebas unitarias
- [ ] Error boundaries

## 📝 Convenciones de Código

- Componentes en PascalCase
- Props con interfaz explícita
- Comentarios JSDoc en componentes importantes
- Manejo de errores en hooks
- Loading states en componentes

## 📚 Recursos

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com)
- [Material Symbols](https://fonts.google.com/icons)

---

**Arquitectura diseñada para escalabilidad, mantenibilidad y profesionalismo.** ✨
