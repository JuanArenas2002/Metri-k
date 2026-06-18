/**
 * Export Utilities
 * Functions for exporting analysis data to JSON / clipboard.
 */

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
