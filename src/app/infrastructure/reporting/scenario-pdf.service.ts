import { Injectable } from '@angular/core';
import { Chart } from 'chart.js';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Kpi } from '../../domain/entities/kpi.entity';
import { Scenario } from '../../domain/entities/scenario.entity';
import {
  CUSTOM_TEMPLATE_METADATA,
  CustomTemplate,
  PredefinedStrategy,
  STRATEGY_METADATA,
} from '../../domain/entities/strategy.entity';

interface KpiDescriptor {
  key: keyof Kpi;
  label: string;
  unit: string;
  digits: number;
}

const KPI_LIST: readonly KpiDescriptor[] = [
  { key: 'totalWaterLiters', label: 'Agua total consumida', unit: 'L', digits: 2 },
  { key: 'totalEnergyKwh', label: 'Energía total', unit: 'kWh', digits: 3 },
  { key: 'pumpEnergyKwh', label: 'Energía de la bomba', unit: 'kWh', digits: 3 },
  { key: 'fanEnergyKwh', label: 'Energía de ventilación', unit: 'kWh', digits: 3 },
  { key: 'finalCropGrowth', label: 'Crecimiento final del cultivo', unit: 'GDD', digits: 3 },
  { key: 'waterEfficiency', label: 'Eficiencia hídrica (crecimiento/L)', unit: '', digits: 4 },
  { key: 'waterStressHours', label: 'Horas de estrés hídrico', unit: 'h', digits: 1 },
  { key: 'irrigationActivations', label: 'Activaciones de riego', unit: '', digits: 0 },
  { key: 'ventilationHours', label: 'Horas de ventilación', unit: 'h', digits: 1 },
  { key: 'ventilationActivations', label: 'Activaciones de ventilación', unit: '', digits: 0 },
];

const GREEN: [number, number, number] = [46, 125, 50];
const DARK: [number, number, number] = [33, 33, 33];

@Injectable({ providedIn: 'root' })
export class ScenarioPdfService {
  /** Genera y descarga el informe PDF de un escenario. */
  generate(scenario: Scenario): void {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    const contentWidth = pageWidth - margin * 2;
    let y = margin;

    // ── Cabecera ─────────────────────────────────────────────
    doc.setFillColor(...GREEN);
    doc.rect(0, 0, pageWidth, 8, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...GREEN);
    doc.text('Informe de escenario', margin, y + 18);
    y += 34;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(...DARK);
    doc.text(this.title(scenario), margin, y);
    y += 16;

    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `ID: ${scenario.id}  ·  Generado el ${this.formatDate(new Date())}`,
      margin,
      y,
    );
    y += 22;

    // ── Descripción ──────────────────────────────────────────
    doc.setFontSize(11);
    doc.setTextColor(...DARK);
    const description = this.description(scenario);
    const lines = doc.splitTextToSize(description, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 14 + 10;

    // ── Ficha del escenario ──────────────────────────────────
    autoTable(doc, {
      startY: y,
      head: [['Parámetro', 'Valor']],
      body: this.metadataRows(scenario),
      theme: 'striped',
      headStyles: { fillColor: GREEN, textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 10, cellPadding: 5 },
      margin: { left: margin, right: margin },
    });
    y = this.afterTableY(doc) + 18;

    // ── Tabla de KPIs ────────────────────────────────────────
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...GREEN);
    doc.text('Indicadores clave (KPIs)', margin, y);
    y += 8;

    autoTable(doc, {
      startY: y,
      head: [['Indicador', 'Valor', 'Unidad']],
      body: KPI_LIST.map((kpi) => [
        kpi.label,
        this.formatNumber(Number(scenario.kpis[kpi.key] ?? 0), kpi.digits),
        kpi.unit || '—',
      ]),
      theme: 'grid',
      headStyles: { fillColor: GREEN, textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 10, cellPadding: 5 },
      columnStyles: {
        1: { halign: 'right' },
        2: { halign: 'center' },
      },
      margin: { left: margin, right: margin },
    });
    y = this.afterTableY(doc) + 24;

    // ── Gráfica de evolución ─────────────────────────────────
    const chartImage = this.buildChartImage(scenario);
    if (chartImage) {
      const chartHeight = contentWidth * 0.47;
      if (y + chartHeight + 20 > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(...GREEN);
      doc.text('Evolución durante la simulación', margin, y);
      y += 12;
      doc.addImage(chartImage, 'PNG', margin, y, contentWidth, chartHeight);
    }

    doc.save(this.fileName(scenario));
  }

  // ── Textos ─────────────────────────────────────────────────

  private title(scenario: Scenario): string {
    if (scenario.isCustom) {
      const template = scenario.template
        ? CUSTOM_TEMPLATE_METADATA[scenario.template]?.label
        : '';
      return `Estrategia personalizada «${scenario.name}»${template ? ` · plantilla ${template}` : ''}`;
    }
    const meta = STRATEGY_METADATA[scenario.strategy as PredefinedStrategy];
    return `Estrategia predefinida «${meta?.label ?? scenario.strategy}»`;
  }

  private description(scenario: Scenario): string {
    if (scenario.isCustom && scenario.template) {
      const tpl = CUSTOM_TEMPLATE_METADATA[scenario.template as CustomTemplate];
      return (
        `Escenario personalizado construido a partir de la plantilla «${tpl?.label}». ` +
        `${tpl?.description ?? ''} La simulación se ejecutó durante ${scenario.durationDays} ` +
        `día(s) sobre el modelo físico del invernadero, y los indicadores siguientes resumen ` +
        `su comportamiento en cuanto a consumo de agua, energía, crecimiento del cultivo y estrés hídrico.`
      );
    }
    const meta = STRATEGY_METADATA[scenario.strategy as PredefinedStrategy];
    return (
      `${meta?.description ?? 'Estrategia de riego predefinida.'} ` +
      `Filosofía de control: ${meta?.philosophy ?? '—'}. La simulación se ejecutó durante ` +
      `${scenario.durationDays} día(s) sobre el modelo físico del invernadero, y los indicadores ` +
      `siguientes resumen su comportamiento en cuanto a consumo de agua, energía, crecimiento ` +
      `del cultivo y estrés hídrico.`
    );
  }

  private metadataRows(scenario: Scenario): string[][] {
    const rows: string[][] = [
      ['Tipo', scenario.isCustom ? 'Personalizada' : 'Predefinida'],
      [
        'Estrategia / plantilla',
        scenario.isCustom
          ? CUSTOM_TEMPLATE_METADATA[scenario.template as CustomTemplate]?.label ??
            scenario.template ??
            '—'
          : STRATEGY_METADATA[scenario.strategy as PredefinedStrategy]?.label ??
            scenario.strategy,
      ],
      ['Duración', `${scenario.durationDays} día(s)`],
      ['Ubicación', scenario.location ?? 'No especificada (cielo despejado)'],
      ['Estado', 'Completado'],
    ];

    const params = this.formatParameters(scenario);
    for (const [key, value] of params) {
      rows.push([key, value]);
    }
    return rows;
  }

  private formatParameters(scenario: Scenario): [string, string][] {
    const params = scenario.parameters;
    if (!params || typeof params !== 'object') return [];
    const out: [string, string][] = [];

    for (const [key, value] of Object.entries(params)) {
      if (key === 'windows' && Array.isArray(value)) {
        const windows = value
          .map(
            (w: { start?: number; end?: number }) =>
              `${this.hoursToTime(w.start)}–${this.hoursToTime(w.end)}`,
          )
          .join(', ');
        out.push(['Ventanas de riego', windows]);
      } else if (key.includes('window') && typeof value === 'number') {
        out.push([this.paramLabel(key), this.hoursToTime(value)]);
      } else {
        out.push([this.paramLabel(key), String(value)]);
      }
    }
    return out;
  }

  private paramLabel(key: string): string {
    const labels: Record<string, string> = {
      moisture_on: 'Humedad de activación (%)',
      moisture_off: 'Humedad de parada (%)',
      window_start: 'Inicio de ventana',
      window_end: 'Fin de ventana',
      preventive_limit: 'Límite preventivo (%)',
      safety_limit: 'Límite de seguridad (%)',
    };
    return labels[key] ?? key;
  }

  // ── Gráfica offscreen con Chart.js ─────────────────────────

  private buildChartImage(scenario: Scenario): string | null {
    const samples = scenario.hourlySamples;
    if (!samples?.length) return null;

    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 470;

    const labels = samples.map(
      (s) => `D${s.day} ${String(Math.floor(s.hour)).padStart(2, '0')}h`,
    );

    const chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Humedad del suelo (%)',
            data: samples.map((s) => s.soilMoisture),
            borderColor: '#1565c0',
            backgroundColor: 'rgba(21, 101, 192, 0.1)',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
            fill: true,
            yAxisID: 'y',
          },
          {
            label: 'Crecimiento del cultivo (índice)',
            data: samples.map((s) => s.cropGrowth),
            borderColor: '#2e7d32',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        responsive: false,
        animation: false,
        plugins: {
          legend: { position: 'top' },
        },
        scales: {
          y: {
            position: 'left',
            min: 0,
            max: 100,
            title: { display: true, text: 'Humedad del suelo (%)' },
          },
          y1: {
            position: 'right',
            title: { display: true, text: 'Crecimiento' },
            grid: { drawOnChartArea: false },
          },
          x: {
            ticks: { maxTicksLimit: 14, autoSkip: true, maxRotation: 0 },
          },
        },
      },
    });

    const image = canvas.toDataURL('image/png', 1.0);
    chart.destroy();
    return image;
  }

  // ── Utilidades ─────────────────────────────────────────────

  private afterTableY(doc: jsPDF): number {
    return (doc as unknown as { lastAutoTable: { finalY: number } })
      .lastAutoTable.finalY;
  }

  private formatNumber(value: number, digits: number): string {
    return new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  }

  private hoursToTime(value: number | undefined): string {
    if (value == null || Number.isNaN(value)) return '—';
    const hours = Math.floor(value);
    const minutes = Math.round((value - hours) * 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  private formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  }

  private fileName(scenario: Scenario): string {
    const base = scenario.isCustom
      ? scenario.name
      : STRATEGY_METADATA[scenario.strategy as PredefinedStrategy]?.label ??
        scenario.strategy;
    const safe = (base || 'escenario')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase();
    return `${safe || 'escenario'}_${scenario.id}.pdf`;
  }
}
