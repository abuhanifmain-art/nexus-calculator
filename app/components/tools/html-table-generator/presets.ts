import { DEFAULT_STYLE_CONFIG, TableDocument, TablePreset, TableRow } from './types';

let idSeq = 1;
export function nextUid(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${idSeq}-${Math.random().toString(36).slice(2, 6)}`;
}

export const TABLE_PRESETS: TablePreset[] = [
  {
    id: 'pricing',
    name: 'Pricing Matrix',
    tagline: 'SaaS tier comparison',
    headers: [
      { text: 'Feature', align: 'left' },
      { text: 'Starter', align: 'center' },
      { text: 'Pro Plan', align: 'center' },
      { text: 'Enterprise', align: 'center' },
    ],
    rows: [
      ['Monthly Price', '$0 / mo', '$29 / mo', '$99 / mo'],
      ['Cloud Storage', '10 GB', '250 GB', '5 TB Dedicated'],
      ['Team Seats', 'Up to 3', 'Up to 25', 'Unlimited'],
      ['API Access', 'Read-Only', 'Full REST & Webhooks', 'Dedicated Cluster'],
      ['Support SLA', 'Community', 'Priority Email', '24/7 Phone & Slack'],
    ],
    footerCells: ['Best For', 'Hobbyists', 'Growing Teams', 'Global Orgs'],
    style: {
      tableCaption: 'SaaS Subscription Plans Comparison',
      showHeader: true,
      showFooter: true,
      borderStyle: 'horizontal',
      paddingSize: 'comfortable',
      zebraStriping: 'even',
      hoverEffects: true,
      customColorsEnabled: true,
      headerBgColor: '#166534',
      headerTextColor: '#ffffff',
      rowBgColor: '#ffffff',
      rowTextColor: '#0f172a',
      altRowBgColor: '#f8fafc',
      borderColor: '#e2e8f0',
      shadowType: 'md',
      roundedCorners: true,
    },
  },
  {
    id: 'financial',
    name: 'Financial Summary',
    tagline: 'Quarterly P&L + totals',
    headers: [
      { text: 'Quarter', align: 'left' },
      { text: 'Revenue', align: 'right' },
      { text: 'Expenses', align: 'right' },
      { text: 'Net Cashflow', align: 'right' },
      { text: 'Margin', align: 'right' },
    ],
    rows: [
      ['Q1 2026', '$182,500', '$94,200', '+$88,300', '48.4%'],
      ['Q2 2026', '$204,100', '$110,800', '+$93,300', '45.7%'],
      ['Q3 2026', '$198,000', '$101,500', '+$96,500', '48.7%'],
      ['Q4 2026', '$245,600', '$125,000', '+$120,600', '49.1%'],
    ],
    footerCells: ['FY 2026 Total', '$830,200', '$431,500', '+$398,700', '48.0%'],
    style: {
      tableCaption: 'FY 2026 Quarterly Financial Summary',
      showHeader: true,
      showFooter: true,
      borderStyle: 'horizontal',
      paddingSize: 'comfortable',
      zebraStriping: 'none',
      hoverEffects: true,
      customColorsEnabled: true,
      headerBgColor: '#0f172a',
      headerTextColor: '#ffffff',
      rowBgColor: '#ffffff',
      rowTextColor: '#0f172a',
      altRowBgColor: '#f1f5f9',
      borderColor: '#cbd5e1',
      shadowType: 'sm',
      roundedCorners: true,
    },
  },
  {
    id: 'timetable',
    name: 'Class Timetable',
    tagline: 'With merged breaks',
    headers: [
      { text: 'Time', align: 'center', width: '120px' },
      { text: 'Monday', align: 'center' },
      { text: 'Tuesday', align: 'center' },
      { text: 'Wednesday', align: 'center' },
      { text: 'Thursday', align: 'center' },
      { text: 'Friday', align: 'center' },
    ],
    rows: [
      ['09:00 - 10:15', 'Mathematics', 'Biology Lab', 'Literature', 'World History', 'Physics'],
      ['10:15 - 10:45', 'Morning Break (All Departments)', '', '', '', ''],
      ['10:45 - 12:00', 'Computer Science', 'Physics Seminar', 'Chemistry', 'Creative Writing', 'Economics'],
      ['12:00 - 13:00', 'Lunch Break', '', '', '', ''],
      ['13:00 - 14:15', 'Statistics', 'Design Studio', 'Research Lab', 'Data Ethics', 'Team Demo'],
    ],
    merges: [
      { r: 1, c: 1, rowSpan: 1, colSpan: 5 },
      { r: 3, c: 1, rowSpan: 1, colSpan: 5 },
    ],
    style: {
      tableCaption: 'Weekly Academic Schedule',
      showHeader: true,
      showFooter: false,
      borderStyle: 'all',
      paddingSize: 'comfortable',
      zebraStriping: 'none',
      hoverEffects: false,
      customColorsEnabled: true,
      headerBgColor: '#1d4ed8',
      headerTextColor: '#ffffff',
      rowBgColor: '#ffffff',
      rowTextColor: '#1e293b',
      altRowBgColor: '#eff6ff',
      borderColor: '#93c5fd',
      shadowType: 'md',
      roundedCorners: true,
    },
  },
  {
    id: 'comparison',
    name: 'Device Specs',
    tagline: 'Hardware matrix',
    headers: [
      { text: 'Specification', align: 'left' },
      { text: 'iPhone 16 Pro', align: 'center' },
      { text: 'Galaxy S25 Ultra', align: 'center' },
      { text: 'Pixel 9 Pro', align: 'center' },
    ],
    rows: [
      ['Display', '6.3" OLED 120Hz', '6.9" AMOLED 120Hz', '6.3" LTPO OLED'],
      ['Main Camera', '48 MP Fusion', '200 MP Wide', '50 MP Octa PD'],
      ['Chipset', 'Apple A18 Pro', 'Snapdragon 8 Elite', 'Google Tensor G4'],
      ['Battery', '3,582 mAh', '5,000 mAh', '4,700 mAh'],
      ['Starting Price', '$999', '$1,299', '$999'],
    ],
    style: {
      tableCaption: 'Flagship Smartphone Hardware Comparison',
      showHeader: true,
      showFooter: false,
      borderStyle: 'all',
      paddingSize: 'comfortable',
      zebraStriping: 'odd',
      hoverEffects: true,
      customColorsEnabled: false,
      shadowType: 'sm',
      roundedCorners: true,
    },
  },
  {
    id: 'catalog',
    name: 'Product Catalog',
    tagline: 'SKU inventory sheet',
    headers: [
      { text: 'SKU', align: 'left', width: '110px' },
      { text: 'Item Name', align: 'left' },
      { text: 'Category', align: 'left' },
      { text: 'In Stock', align: 'right' },
      { text: 'Unit Price', align: 'right' },
    ],
    rows: [
      ['APP-109', 'Wireless Studio Earbuds', 'Electronics', '240', '$49.50'],
      ['HOM-551', 'Ergonomic Lumbar Pillow', 'Home Office', '85', '$22.00'],
      ['OFF-312', 'Walnut Desk Organizer', 'Accessories', '12', '$18.75'],
      ['SPO-903', 'Insulated Steel Bottle', 'Outdoors', '410', '$14.90'],
    ],
    footerCells: ['4 SKUs', 'Active Catalog', '', '747', 'Avg $26.29'],
    style: {
      tableCaption: 'Warehouse Product Catalog',
      showHeader: true,
      showFooter: true,
      borderStyle: 'horizontal',
      paddingSize: 'compact',
      zebraStriping: 'even',
      hoverEffects: true,
      customColorsEnabled: false,
      shadowType: 'none',
      roundedCorners: false,
    },
  },
  {
    id: 'analytics',
    name: 'Web Analytics',
    tagline: 'Traffic KPI report',
    headers: [
      { text: 'Landing Page', align: 'left' },
      { text: 'Pageviews', align: 'right' },
      { text: 'Users', align: 'right' },
      { text: 'Avg. Duration', align: 'right' },
      { text: 'Bounce Rate', align: 'right' },
    ],
    rows: [
      ['/en', '142,500', '98,300', '1m 45s', '41.2%'],
      ['/en/tools/csv-viewer', '84,100', '64,200', '3m 12s', '24.5%'],
      ['/en/tools/mime-type-checker', '55,200', '41,000', '4m 50s', '18.3%'],
      ['/en/tools/html-table-generator', '32,900', '25,100', '5m 24s', '15.9%'],
    ],
    style: {
      tableCaption: 'Monthly Landing Page Performance',
      showHeader: true,
      showFooter: false,
      borderStyle: 'horizontal',
      paddingSize: 'compact',
      zebraStriping: 'even',
      hoverEffects: true,
      customColorsEnabled: false,
      shadowType: 'sm',
      roundedCorners: true,
    },
  },
  {
    id: 'admin',
    name: 'Team Directory',
    tagline: 'Admin user roles',
    headers: [
      { text: 'Member', align: 'left' },
      { text: 'Role', align: 'left' },
      { text: 'Status', align: 'center' },
      { text: 'Access Tier', align: 'center' },
      { text: 'Last Seen', align: 'right' },
    ],
    rows: [
      ['Alice Vance', 'Lead Architect', 'Active', 'Admin', '2m ago'],
      ['Robert Miller', 'Content Editor', 'Active', 'Editor', '14m ago'],
      ['Sarah Jenkins', 'Data Engineer', 'Away', 'Maintainer', '1h ago'],
      ['Thomas Crate', 'Security Auditor', 'Active', 'Read-Only', '1d ago'],
    ],
    style: {
      tableCaption: 'Workspace Team Access Directory',
      showHeader: true,
      showFooter: false,
      borderStyle: 'outline',
      paddingSize: 'spacious',
      zebraStriping: 'odd',
      hoverEffects: true,
      customColorsEnabled: true,
      headerBgColor: '#0369a1',
      headerTextColor: '#ffffff',
      rowBgColor: '#ffffff',
      rowTextColor: '#0f172a',
      altRowBgColor: '#f0f9ff',
      borderColor: '#bae6fd',
      shadowType: 'lg',
      roundedCorners: true,
    },
  },
  {
    id: 'seo',
    name: 'SEO Benchmark',
    tagline: 'Competitor audit',
    headers: [
      { text: 'Domain', align: 'left' },
      { text: 'Domain Rating', align: 'right' },
      { text: 'Ref. Domains', align: 'right' },
      { text: 'Organic Traffic', align: 'right' },
      { text: 'Top-10 Keywords', align: 'right' },
    ],
    rows: [
      ['nexuscalculator.net', '68', '12,400', '450,000', '4,200'],
      ['competitor-alpha.io', '72', '28,500', '620,000', '5,100'],
      ['competitor-beta.com', '54', '4,100', '110,000', '1,400'],
      ['competitor-gamma.org', '45', '1,800', '45,000', '600'],
    ],
    style: {
      tableCaption: 'Organic Search Competitor Matrix',
      showHeader: true,
      showFooter: false,
      borderStyle: 'all',
      paddingSize: 'comfortable',
      zebraStriping: 'none',
      hoverEffects: true,
      customColorsEnabled: false,
      shadowType: 'md',
      roundedCorners: true,
    },
  },
];

export function buildDocumentFromPreset(preset: TablePreset): TableDocument {
  const headers = preset.headers.map((h) => ({
    id: nextUid('col'),
    text: h.text,
    align: h.align,
    width: h.width,
  }));

  const rows: TableRow[] = preset.rows.map((rVals) => ({
    id: nextUid('row'),
    cells: headers.map((_, cIdx) => ({
      id: nextUid('cell'),
      content: rVals[cIdx] ?? '',
      colSpan: 1,
      rowSpan: 1,
      isMerged: false,
    })),
  }));

  // Apply preset merges cleanly on the newly constructed matrix
  if (preset.merges) {
    for (const m of preset.merges) {
      if (
        m.r >= 0 &&
        m.c >= 0 &&
        m.r + m.rowSpan <= rows.length &&
        m.c + m.colSpan <= headers.length
      ) {
        rows[m.r].cells[m.c].rowSpan = m.rowSpan;
        rows[m.r].cells[m.c].colSpan = m.colSpan;
        for (let rr = m.r; rr < m.r + m.rowSpan; rr++) {
          for (let cc = m.c; cc < m.c + m.colSpan; cc++) {
            if (rr === m.r && cc === m.c) continue;
            rows[rr].cells[cc].isMerged = true;
            rows[rr].cells[cc].mergedInto = [m.r, m.c];
            rows[rr].cells[cc].rowSpan = 1;
            rows[rr].cells[cc].colSpan = 1;
          }
        }
      }
    }
  }

  const footerCells = headers.map((h, i) => preset.footerCells?.[i] ?? (i === 0 ? 'Summary' : ''));

  return {
    headers,
    rows,
    footerCells,
    style: {
      ...DEFAULT_STYLE_CONFIG,
      ...preset.style,
    },
  };
}

export function createDefaultDocument(): TableDocument {
  return {
    headers: [
      { id: 'col-0', text: 'Product Name', align: 'left' },
      { id: 'col-1', text: 'Category', align: 'left' },
      { id: 'col-2', text: 'Status', align: 'center' },
      { id: 'col-3', text: 'Price', align: 'right' },
    ],
    rows: [
      {
        id: 'row-0',
        cells: [
          { id: 'cell-0-0', content: 'Wireless Earbuds', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-0-1', content: 'Electronics', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-0-2', content: 'In Stock', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-0-3', content: '$59.99', colSpan: 1, rowSpan: 1, isMerged: false },
        ],
      },
      {
        id: 'row-1',
        cells: [
          { id: 'cell-1-0', content: 'Running Shoes', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-1-1', content: 'Apparel', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-1-2', content: 'In Stock', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-1-3', content: '$89.50', colSpan: 1, rowSpan: 1, isMerged: false },
        ],
      },
      {
        id: 'row-2',
        cells: [
          { id: 'cell-2-0', content: 'Ergonomic Desk', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-2-1', content: 'Furniture', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-2-2', content: 'Out of Stock', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-2-3', content: '$299.00', colSpan: 1, rowSpan: 1, isMerged: false },
        ],
      },
      {
        id: 'row-3',
        cells: [
          { id: 'cell-3-0', content: 'Smart Watch', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-3-1', content: 'Electronics', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-3-2', content: 'Low Stock', colSpan: 1, rowSpan: 1, isMerged: false },
          { id: 'cell-3-3', content: '$189.99', colSpan: 1, rowSpan: 1, isMerged: false },
        ],
      },
    ],
    footerCells: ['4 Products', '3 Categories', 'Active', '$638.48'],
    style: { ...DEFAULT_STYLE_CONFIG },
  };
}
