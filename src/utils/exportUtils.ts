/**
 * Export Utilities
 * Functions for exporting charts to PNG and analysis to PDF/JSON
 */

// jspdf y html2canvas (~500 KB) se cargan dinámicamente solo al exportar.

/**
 * Export a chart element as PNG
 */
export const exportChartAsPNG = async (
  elementId: string,
  filename: string = 'chart'
): Promise<boolean> => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error(`Element with ID ${elementId} not found`);
      return false;
    }

    const { default: html2canvas } = await import('html2canvas');
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
    });

    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = image;
    link.download = `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return true;
  } catch (error) {
    console.error('Error exporting chart as PNG:', error);
    return false;
  }
};

/**
 * Export multiple charts as a single PDF
 */
export const exportChartsToPDF = async (
  chartElements: { id: string; title: string }[],
  pdfTitle: string = 'Análisis Scopus',
  authorName?: string
): Promise<boolean> => {
  try {
    const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
      import('jspdf'),
      import('html2canvas'),
    ]);
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 15;

    let yPosition = margin;

    // Add title
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text(pdfTitle, margin, yPosition);
    yPosition += 15;

    if (authorName) {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Investigador: ${authorName}`, margin, yPosition);
      yPosition += 10;
    }

    // Add timestamp
    pdf.setFontSize(10);
    pdf.setTextColor(128, 128, 128);
    const timestamp = new Date().toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    pdf.text(`Generado: ${timestamp}`, margin, yPosition);
    pdf.setTextColor(0, 0, 0);
    yPosition += 15;

    // Add each chart
    for (const chart of chartElements) {
      const element = document.getElementById(chart.id);
      if (!element) {
        console.warn(`Element with ID ${chart.id} not found`);
        continue;
      }

      // Check if we need a new page
      if (yPosition > pageHeight - 80) {
        pdf.addPage();
        yPosition = margin;
      }

      // Add chart title
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text(chart.title, margin, yPosition);
      yPosition += 10;

      // Capture chart canvas
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 1.5,
      });

      const image = canvas.toDataURL('image/png');
      const chartHeight = (canvas.height / canvas.width) * (pageWidth - 2 * margin);
      const maxHeight = pageHeight - yPosition - margin;

      let finalHeight = chartHeight;
      let finalWidth = pageWidth - 2 * margin;

      if (chartHeight > maxHeight) {
        // Chart too tall for current page, add new page
        pdf.addPage();
        yPosition = margin;
        finalHeight = pageHeight - 2 * margin;
        finalWidth = pageWidth - 2 * margin;
      }

      pdf.addImage(image, 'PNG', margin, yPosition, finalWidth, finalHeight);
      yPosition += finalHeight + 15;
    }

    // Save PDF
    pdf.save(`${pdfTitle.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
    return true;
  } catch (error) {
    console.error('Error exporting PDF:', error);
    return false;
  }
};

/**
 * Export analysis data as JSON
 */
export const exportAnalysisAsJSON = (
  data: any,
  filename: string = 'scopus_analysis'
): boolean => {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);

    return true;
  } catch (error) {
    console.error('Error exporting JSON:', error);
    return false;
  }
};

/**
 * Copy data to clipboard as JSON
 */
export const copyToClipboard = async (data: any): Promise<boolean> => {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    await navigator.clipboard.writeText(jsonString);
    return true;
  } catch (error) {
    console.error('Error copying to clipboard:', error);
    return false;
  }
};
