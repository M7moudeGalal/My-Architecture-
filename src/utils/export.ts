import { toPng, toSvg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import type { ArchitectureGraph, ArchitectureNode, ArchitectureEdge } from '@/types/architecture';

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportJSON(graph: ArchitectureGraph, score?: unknown): void {
  const data = JSON.stringify({ graph, score }, null, 2);
  downloadFile(data, 'architecture.json', 'application/json');
}

export function exportMermaid(graph: ArchitectureGraph): string {
  const lines: string[] = ['graph TD'];

  const categoryShapes: Record<string, string> = {
    client: '[%s]',
    gateway: '[%s]',
    service: '[%s]',
    database: '[(%s)]',
    cache: '[(%s)]',
    queue: '{{%s}}',
    storage: '[(%s)]',
    cloud: '[%s]',
    kubernetes: '[%s]',
    container: '[%s]',
    auth: '[%s]',
    external: '[%s]',
  };

  for (const node of graph.nodes) {
    const shape = categoryShapes[node.category] ?? '[%s]';
    const label = shape.replace('%s', `${node.name}\\n${node.technology}`);
    lines.push(`  ${node.id}${label}`);
  }

  for (const edge of graph.edges) {
    const arrow =
      edge.type === 'async' || edge.type === 'event' ? '-.->' : '-->';
    const labelPart = edge.label ? `|${edge.label}|` : '';
    lines.push(`  ${edge.source} ${arrow}${labelPart} ${edge.target}`);
  }

  return lines.join('\n');
}

export function downloadMermaid(graph: ArchitectureGraph): void {
  const content = exportMermaid(graph);
  downloadFile(content, 'architecture.mmd', 'text/plain');
}

export async function exportSVG(container: HTMLElement, filename = 'architecture.svg'): Promise<void> {
  const viewport = (container.querySelector('.react-flow__viewport') as HTMLElement) || container;

  const dataUrl = await toSvg(viewport, {
    backgroundColor: '#0a0d14',
    filter: (node) => {
      if (node instanceof HTMLElement) {
        if (
          node.classList.contains('react-flow__controls') ||
          node.classList.contains('react-flow__minimap') ||
          node.classList.contains('react-flow__panel')
        ) {
          return false;
        }
      }
      return true;
    },
  });

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

/**
 * High-definition PNG export capturing all HTML custom node cards, badges, and SVG connections.
 */
export async function exportPNG(container: HTMLElement, filename = 'architecture.png'): Promise<void> {
  const viewport = (container.querySelector('.react-flow__viewport') as HTMLElement) || container;

  const dataUrl = await toPng(viewport, {
    backgroundColor: '#0a0d14',
    quality: 1,
    pixelRatio: 2,
    filter: (node) => {
      if (node instanceof HTMLElement) {
        if (
          node.classList.contains('react-flow__controls') ||
          node.classList.contains('react-flow__minimap') ||
          node.classList.contains('react-flow__panel')
        ) {
          return false;
        }
      }
      return true;
    },
  });

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

/**
 * Professional PDF export capturing the full architecture diagram blueprint with metadata.
 */
export async function exportPDF(container: HTMLElement, filename = 'architecture.pdf'): Promise<void> {
  const viewport = (container.querySelector('.react-flow__viewport') as HTMLElement) || container;

  const dataUrl = await toPng(viewport, {
    backgroundColor: '#0a0d14',
    quality: 1,
    pixelRatio: 2,
    filter: (node) => {
      if (node instanceof HTMLElement) {
        if (
          node.classList.contains('react-flow__controls') ||
          node.classList.contains('react-flow__minimap') ||
          node.classList.contains('react-flow__panel')
        ) {
          return false;
        }
      }
      return true;
    },
  });

  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to render architecture image for PDF'));
  });

  const imgWidth = img.width / 2;
  const imgHeight = img.height / 2;

  const pageWidth = Math.max(imgWidth + 60, 842);
  const pageHeight = Math.max(imgHeight + 100, 595);

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [pageWidth, pageHeight],
  });

  // Dark Canvas Background
  pdf.setFillColor(10, 13, 20);
  pdf.rect(0, 0, pageWidth, pageHeight, 'F');

  // Title Header
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(16);
  pdf.text('Geno AI Architecture Blueprint', 30, 35);

  pdf.setFontSize(9);
  pdf.setTextColor(148, 163, 184);
  pdf.text(`Exported: ${new Date().toLocaleString()} | High-Resolution Diagram`, 30, 50);

  // Diagram Image
  pdf.addImage(dataUrl, 'PNG', 30, 65, imgWidth, imgHeight);

  pdf.save(filename);
}

export function getNodesForExport(graph: ArchitectureGraph): ArchitectureNode[] {
  return graph.nodes;
}

export function getEdgesForExport(graph: ArchitectureGraph): ArchitectureEdge[] {
  return graph.edges;
}
