import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

// Download data as CSV
export const downloadCSV = (data, filename) => {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csv = [headers.join(','), ...data.map(row => headers.map(h => `"${row[h] ?? ''}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${filename}.csv`; a.click();
  URL.revokeObjectURL(url);
};

// Download data as Excel
export const downloadExcel = (data, filename) => {
  if (!data || data.length === 0) return;
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Report');
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

// Download data as PDF
export const downloadPDF = (data, filename, title) => {
  if (!data || data.length === 0) return;
  const doc = new jsPDF();
  const headers = Object.keys(data[0]);
  
  // Title
  doc.setFontSize(18);
  doc.setTextColor(212, 175, 55);
  doc.text(title || 'HeritCraft Report', 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 30);
  
  // Table header
  let y = 40;
  doc.setFontSize(9);
  doc.setTextColor(0);
  doc.setFillColor(212, 175, 55);
  const colWidth = (doc.internal.pageSize.width - 28) / Math.min(headers.length, 5);
  const displayHeaders = headers.slice(0, 5);
  
  displayHeaders.forEach((h, i) => {
    doc.rect(14 + i * colWidth, y - 5, colWidth, 8, 'F');
    doc.setTextColor(0);
    doc.text(h.substring(0, 15), 16 + i * colWidth, y);
  });
  y += 8;

  // Table rows
  doc.setTextColor(60);
  data.forEach((row) => {
    if (y > 280) { doc.addPage(); y = 20; }
    displayHeaders.forEach((h, i) => {
      const val = String(row[h] ?? '').substring(0, 20);
      doc.text(val, 16 + i * colWidth, y);
    });
    y += 7;
  });

  doc.save(`${filename}.pdf`);
};

// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);
};

// Format date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
};
