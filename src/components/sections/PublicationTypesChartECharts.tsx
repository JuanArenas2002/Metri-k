import React, { useEffect, useRef } from "react";
import * as echarts from "echarts";

interface PublicationType {
  type: string;
  count: number;
  percentage: number;
}

interface PublicationTypesChartProps {
  data: PublicationType[];
}

/**
 * PublicationTypesChart Component
 * Interactive ECharts pie chart with click-to-toggle functionality
 */
const PublicationTypesChart: React.FC<PublicationTypesChartProps> = ({
  data,
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return;

    // Inicializar chart
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current, null, {
        renderer: "canvas",
      });
    }

    // Colores profesionales
    const colors = [
      "#3B82F6", // Blue
      "#EF4444", // Red
      "#10B981", // Green
      "#F59E0B", // Amber
      "#8B5CF6", // Purple
      "#EC4899", // Pink
      "#06B6D4", // Cyan
      "#F97316", // Orange
    ];

    // Preparar datos para el pie chart
    const pieData = data.map((item, index) => ({
      name: item.type,
      value: item.count,
      itemStyle: {
        color: colors[index % colors.length],
      },
    }));

    const option: echarts.EChartsOption = {
      title: {
        text: "Distribución de Tipos de Publicación",
        subtext: "Clasificación por categoría de investigación",
        left: "center",
        textStyle: {
          fontSize: 16,
          fontWeight: "bold",
          color: "#1f2937",
        },
      },
      tooltip: {
        trigger: "item",
        backgroundColor: "rgba(31, 41, 55, 0.9)",
        borderColor: "#4b5563",
        textStyle: {
          color: "#f3f4f6",
        },
        formatter: (params: any) => {
          if (params.componentSubType !== "pie") return "";
          return `
            <div class="font-semibold text-blue-300 mb-2">${params.name}</div>
            <div class="text-sm">
              <span class="text-gray-300">Cantidad: </span>
              <span class="font-bold">${params.value}</span>
            </div>
            <div class="text-sm">
              <span class="text-gray-300">Porcentaje: </span>
              <span class="font-bold">${params.percent}%</span>
            </div>
          `;
        },
      },
      legend: {
        orient: "vertical",
        left: "left",
        top: 80,
        textStyle: {
          color: "#6b7280",
          fontSize: 11,
        },
        itemGap: 8,
      },
      series: [
        {
          name: "Tipo de Publicación",
          type: "pie",
          radius: ["30%", "70%"],
          center: ["65%", "50%"],
          data: pieData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
            label: {
              show: true,
              fontSize: 12,
              fontWeight: "bold",
              color: "#1f2937",
            },
          },
          label: {
            show: false,
            position: "outside",
            formatter: "{b}: {c} ({d}%)",
            color: "#6b7280",
            fontSize: 11,
          },
          labelLine: {
            show: false,
          },
        },
      ],
    };

    chartInstance.current.setOption(option);

    // Handle click events - toggle series visibility
    const handleClick = (params: any) => {
      if (params.componentSubType === "pie") {
        const legendName = params.name;
        // Toggle visibility
        chartInstance.current?.dispatchAction({
          type: "toggleSelected",
          name: legendName,
        });
      }
    };

    chartInstance.current.on("click", handleClick);

    // Handle resize
    const handleResize = () => {
      chartInstance.current?.resize();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (chartInstance.current) {
        chartInstance.current.off("click", handleClick);
      }
    };
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h4 className="font-bold text-lg text-slate-800 mb-4">
          Tipos de Publicación
        </h4>
        <div className="h-80 flex items-center justify-center text-slate-400 rounded-lg bg-slate-50">
          No hay datos para mostrar
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
      <div className="w-full text-xs text-slate-500 bg-slate-50 px-4 py-2 text-center">
        Haz clic en el gráfico o en la leyenda para mostrar/ocultar categorías
      </div>
      <div className="w-full" ref={chartRef} style={{ height: "400px" }} />
    </div>
  );
};

export default PublicationTypesChart;
