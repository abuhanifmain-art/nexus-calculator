export type ResponsiveMode = 'standard' | 'scrollable' | 'stacked' | 'card';
export type BorderStyle = 'none' | 'outline' | 'all' | 'horizontal' | 'vertical';
export type PaddingSize = 'compact' | 'comfortable' | 'spacious';
export type TextAlign = 'left' | 'center' | 'right';
export type FontSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl';
export type FontWeight = 'normal' | 'medium' | 'semibold' | 'bold';
export type ZebraStriping = 'none' | 'odd' | 'even';
export type ShadowType = 'none' | 'sm' | 'md' | 'lg';

export type ExportTab =
  | 'html'
  | 'tailwind'
  | 'jsx'
  | 'bootstrap'
  | 'divgrid'
  | 'markdown'
  | 'csv'
  | 'json';

export interface TableCell {
  id: string;
  content: string;
  colSpan: number;
  rowSpan: number;
  isMerged: boolean;
  mergedInto?: [number, number];
}

export interface ColumnDef {
  id: string;
  text: string;
  align?: TextAlign;
  width?: string; // e.g. 'auto', '140px', '25%'
}

export interface TableRow {
  id: string;
  cells: TableCell[];
}

export interface TableStyleConfig {
  tableCaption: string;
  showHeader: boolean;
  showFooter: boolean;
  responsiveMode: ResponsiveMode;
  borderStyle: BorderStyle;
  paddingSize: PaddingSize;
  alignment: TextAlign;
  fontSize: FontSize;
  fontWeight: FontWeight;
  zebraStriping: ZebraStriping;
  hoverEffects: boolean;
  stickyHeader: boolean;
  stickyFirstColumn: boolean;
  roundedCorners: boolean;
  shadowType: ShadowType;
  customColorsEnabled: boolean;
  headerBgColor: string;
  headerTextColor: string;
  rowBgColor: string;
  rowTextColor: string;
  altRowBgColor: string;
  borderColor: string;
}

export interface TableDocument {
  headers: ColumnDef[];
  rows: TableRow[];
  footerCells: string[];
  style: TableStyleConfig;
}

export interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  doc: TableDocument;
}

export interface CellRange {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

export interface A11yAuditIssue {
  id: string;
  severity: 'pass' | 'warn' | 'fail' | 'info';
  title: string;
  detail: string;
  badge?: string;
}

export interface TablePreset {
  id: string;
  name: string;
  tagline: string;
  headers: Array<{ text: string; align?: TextAlign; width?: string }>;
  rows: string[][];
  footerCells?: string[];
  merges?: Array<{ r: number; c: number; rowSpan: number; colSpan: number }>;
  style: Partial<TableStyleConfig>;
}

export const DEFAULT_STYLE_CONFIG: TableStyleConfig = {
  tableCaption: 'Product Inventory & Pricing Overview',
  showHeader: true,
  showFooter: false,
  responsiveMode: 'standard',
  borderStyle: 'all',
  paddingSize: 'comfortable',
  alignment: 'left',
  fontSize: 'sm',
  fontWeight: 'normal',
  zebraStriping: 'odd',
  hoverEffects: true,
  stickyHeader: false,
  stickyFirstColumn: false,
  roundedCorners: true,
  shadowType: 'sm',
  customColorsEnabled: false,
  headerBgColor: '#518231',
  headerTextColor: '#ffffff',
  rowBgColor: '#ffffff',
  rowTextColor: '#0f172a',
  altRowBgColor: '#f8fafc',
  borderColor: '#cbd5e1',
};
