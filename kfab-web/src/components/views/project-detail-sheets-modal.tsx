"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  X,
  Plus,
  Trash2,
  FileSpreadsheet,
  Download,
  Check,
  RotateCcw,
  Sparkles,
  Columns,
  Maximize2,
  Minimize2,
  Undo2,
  Info,
  Clock,
  ArrowUp,
  ArrowDown,
  Layers,
  Copy,
  ClipboardPaste,
} from "lucide-react";
import * as XLSX from "xlsx";
import { ProjectCol } from "@/lib/project-monitoring-store";
import { AppUser } from "@/lib/auth-store";

export interface CellAudit {
  updatedBy: string;
  updatedAt: string;
}

export interface FabricationRow {
  id: string;
  item: string;
  qty: string;
  status: string;
  remark: string;
  audit?: Record<string, CellAudit>;
}

export interface MaterialRow {
  id: string;
  itemNo: number | string;
  description: string;
  required: string;
  arrived: string;
  pending: string;
  audit?: Record<string, CellAudit>;
}

export interface ToolRow {
  id: string;
  itemName: string;
  status: string;
  audit?: Record<string, CellAudit>;
}

export interface ProjectWorksheetsData {
  fabrication: FabricationRow[];
  materials: MaterialRow[];
  tools: ToolRow[];
}

export interface SelectionRange {
  sheet: "fabrication" | "material" | "tools";
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

const DEFAULT_AUDIT: CellAudit = {
  updatedBy: "Sachin Singh (SUPER ADMIN)",
  updatedAt: "20-Nov-2026, 12:00 AM",
};

const DEFAULT_FABRICATION_ROWS: FabricationRow[] = [
  { id: "f1", item: "Base Plates 25mm THK", qty: "24 Nos", status: "Done", remark: "Cut & drilled", audit: { item: DEFAULT_AUDIT, qty: DEFAULT_AUDIT, status: DEFAULT_AUDIT, remark: DEFAULT_AUDIT } },
  { id: "f2", item: "Main Built-up Columns (ISMB 400)", qty: "12 Nos", status: "In Progress", remark: "Fit-up ongoing", audit: { item: DEFAULT_AUDIT, qty: DEFAULT_AUDIT, status: DEFAULT_AUDIT, remark: DEFAULT_AUDIT } },
  { id: "f3", item: "Rafter Trusses 18m Span", qty: "06 Nos", status: "In Progress", remark: "4 welded, 2 fit-up", audit: { item: DEFAULT_AUDIT, qty: DEFAULT_AUDIT, status: DEFAULT_AUDIT, remark: DEFAULT_AUDIT } },
  { id: "f4", item: "Roof Purlins 150x50x20 C-Z", qty: "84 Nos", status: "Pending", remark: "Awaiting slitting", audit: { item: DEFAULT_AUDIT, qty: DEFAULT_AUDIT, status: DEFAULT_AUDIT, remark: DEFAULT_AUDIT } },
  { id: "f5", item: "Sag Rods & Tie Runners M16", qty: "120 Nos", status: "Pending", remark: "Threading in queue", audit: { item: DEFAULT_AUDIT, qty: DEFAULT_AUDIT, status: DEFAULT_AUDIT, remark: DEFAULT_AUDIT } },
  { id: "f6", item: "Crane Gantry Girders 40T", qty: "04 Nos", status: "In Progress", remark: "Web & flange aligned", audit: { item: DEFAULT_AUDIT, qty: DEFAULT_AUDIT, status: DEFAULT_AUDIT, remark: DEFAULT_AUDIT } },
  { id: "f7", item: "Bracing Angles ISA 75x75x6", qty: "48 Nos", status: "Done", remark: "Shop primer applied", audit: { item: DEFAULT_AUDIT, qty: DEFAULT_AUDIT, status: DEFAULT_AUDIT, remark: DEFAULT_AUDIT } },
  { id: "f8", item: "Anchor Bolt Cages M24 Gr 8.8", qty: "96 Sets", status: "Done", remark: "Dispatched to site", audit: { item: DEFAULT_AUDIT, qty: DEFAULT_AUDIT, status: DEFAULT_AUDIT, remark: DEFAULT_AUDIT } },
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `f_empty_${i + 9}`,
    item: "",
    qty: "",
    status: "",
    remark: "",
  })),
];

const DEFAULT_MATERIAL_ROWS: MaterialRow[] = [
  { id: "m1", itemNo: 1, description: "ISMB 400 Main Beams", required: "24.5 MT", arrived: "24.5 MT", pending: "0 MT", audit: { description: DEFAULT_AUDIT, required: DEFAULT_AUDIT, arrived: DEFAULT_AUDIT, pending: DEFAULT_AUDIT } },
  { id: "m2", itemNo: 2, description: "ISMC 200 Purlin Channels", required: "16.0 MT", arrived: "12.0 MT", pending: "4.0 MT", audit: { description: DEFAULT_AUDIT, required: DEFAULT_AUDIT, arrived: DEFAULT_AUDIT, pending: DEFAULT_AUDIT } },
  { id: "m3", itemNo: 3, description: "MS Plate 20mm E250", required: "8.5 MT", arrived: "8.5 MT", pending: "0 MT", audit: { description: DEFAULT_AUDIT, required: DEFAULT_AUDIT, arrived: DEFAULT_AUDIT, pending: DEFAULT_AUDIT } },
  { id: "m4", itemNo: 4, description: "MS Plate 12mm E250", required: "6.2 MT", arrived: "4.0 MT", pending: "2.2 MT", audit: { description: DEFAULT_AUDIT, required: DEFAULT_AUDIT, arrived: DEFAULT_AUDIT, pending: DEFAULT_AUDIT } },
  { id: "m5", itemNo: 5, description: "Chequered Plate 6mm Flooring", required: "3.0 MT", arrived: "0 MT", pending: "3.0 MT", audit: { description: DEFAULT_AUDIT, required: DEFAULT_AUDIT, arrived: DEFAULT_AUDIT, pending: DEFAULT_AUDIT } },
  { id: "m6", itemNo: 6, description: "Equal Angle ISA 75x75x6", required: "4.5 MT", arrived: "4.5 MT", pending: "0 MT", audit: { description: DEFAULT_AUDIT, required: DEFAULT_AUDIT, arrived: DEFAULT_AUDIT, pending: DEFAULT_AUDIT } },
  { id: "m7", itemNo: 7, description: "Square Tube 100x100x4", required: "5.0 MT", arrived: "5.0 MT", pending: "0 MT", audit: { description: DEFAULT_AUDIT, required: DEFAULT_AUDIT, arrived: DEFAULT_AUDIT, pending: DEFAULT_AUDIT } },
  { id: "m8", itemNo: 8, description: "Welding Electrodes E7018", required: "50 Pkts", arrived: "50 Pkts", pending: "0 Pkts", audit: { description: DEFAULT_AUDIT, required: DEFAULT_AUDIT, arrived: DEFAULT_AUDIT, pending: DEFAULT_AUDIT } },
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `m_empty_${i + 9}`,
    itemNo: i + 9,
    description: "",
    required: "",
    arrived: "",
    pending: "",
  })),
];

const DEFAULT_TOOL_ROWS: ToolRow[] = [
  { id: "t1", itemName: "Magnetic Core Drill Machine 50mm", status: "Available (Bay 1)", audit: { itemName: DEFAULT_AUDIT, status: DEFAULT_AUDIT } },
  { id: "t2", itemName: "Inverter MIG Welding Machine 400A", status: "Assigned (Line 2)", audit: { itemName: DEFAULT_AUDIT, status: DEFAULT_AUDIT } },
  { id: "t3", itemName: "Pug Cutting Track Machine", status: "Available", audit: { itemName: DEFAULT_AUDIT, status: DEFAULT_AUDIT } },
  { id: "t4", itemName: "Torque Wrench 350 Nm (Calibrated)", status: "In Use", audit: { itemName: DEFAULT_AUDIT, status: DEFAULT_AUDIT } },
  { id: "t5", itemName: "Laser Distance Meter & Alignment Rig", status: "Available", audit: { itemName: DEFAULT_AUDIT, status: DEFAULT_AUDIT } },
  { id: "t6", itemName: "Heavy Web Lifting Clamps 5T", status: "Inspected", audit: { itemName: DEFAULT_AUDIT, status: DEFAULT_AUDIT } },
  { id: "t7", itemName: "Angle Grinder 7\" (Dewalt 2200W)", status: "Available (Stores)", audit: { itemName: DEFAULT_AUDIT, status: DEFAULT_AUDIT } },
  { id: "t8", itemName: "Digital Coating Thickness Gauge (DFT)", status: "Available", audit: { itemName: DEFAULT_AUDIT, status: DEFAULT_AUDIT } },
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `t_empty_${i + 9}`,
    itemName: "",
    status: "",
  })),
];

export interface ProjectDetailSheetsModalProps {
  project: ProjectCol | null;
  currentUser?: AppUser;
  onClose: () => void;
}

export function ProjectDetailSheetsModal({ project, currentUser, onClose }: ProjectDetailSheetsModalProps) {
  const [activeTab, setActiveTab] = useState<"fabrication" | "material" | "tools" | "all">("fabrication");
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Undo History
  const [history, setHistory] = useState<ProjectWorksheetsData[]>([]);

  // Cell Selection & Coordinates (Single Click to Select, Double Click to Edit)
  const [selectedCell, setSelectedCell] = useState<{
    sheet: "fabrication" | "material" | "tools";
    rowIdx: number;
    colIdx: number;
  } | null>({ sheet: "fabrication", rowIdx: 0, colIdx: 0 });

  // Range Selection for multi-cell and multi-row selection
  const [selectionRange, setSelectionRange] = useState<SelectionRange | null>({
    sheet: "fabrication",
    startRow: 0,
    startCol: 0,
    endRow: 0,
    endCol: 0,
  });

  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Double Click / In-Place Editing State
  const [editingCell, setEditingCell] = useState<{
    sheet: "fabrication" | "material" | "tools";
    rowIdx: number;
    colIdx: number;
  } | null>(null);

  const [inlineValue, setInlineValue] = useState<string>("");
  const [formulaValue, setFormulaValue] = useState<string>("");

  // Audit popover state
  const [activeAuditInfo, setActiveAuditInfo] = useState<{
    x: number;
    y: number;
    title: string;
    audit: CellAudit;
  } | null>(null);

  // Row Context Menu state
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    sheet: "fabrication" | "material" | "tools";
    rowIdx: number;
  } | null>(null);

  // Current user display name for audit stamp
  const currentUserName = useMemo(() => {
    if (!currentUser) return "Sachin Singh (SUPER ADMIN)";
    const r = currentUser.role ? ` (${currentUser.role.replace("_", " ")})` : "";
    return `${currentUser.name || currentUser.username || "Operator"}${r}`;
  }, [currentUser]);

  const getNowFormatted = () => {
    const d = new Date();
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Worksheet data state
  const [data, setData] = useState<ProjectWorksheetsData>(() => {
    if (!project) {
      return {
        fabrication: DEFAULT_FABRICATION_ROWS,
        materials: DEFAULT_MATERIAL_ROWS,
        tools: DEFAULT_TOOL_ROWS,
      };
    }
    try {
      const saved = localStorage.getItem(`kfab_worksheets_${project.id}`);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return {
      fabrication: DEFAULT_FABRICATION_ROWS,
      materials: DEFAULT_MATERIAL_ROWS,
      tools: DEFAULT_TOOL_ROWS,
    };
  });

  // Auto-save to localStorage
  useEffect(() => {
    if (!project) return;
    try {
      localStorage.setItem(`kfab_worksheets_${project.id}`, JSON.stringify(data));
    } catch (err) {
      console.error("Failed to save worksheet data", err);
    }
  }, [data, project]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const pushHistory = useCallback(() => {
    setHistory((prev) => [...prev.slice(-20), JSON.parse(JSON.stringify(data))]);
  }, [data]);

  const handleUndo = () => {
    if (history.length === 0) {
      showToast("Nothing to undo.");
      return;
    }
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setData(prev);
    showToast("Reverted last change.");
  };

  // Global mouse up for drag selection
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
    };
    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, []);

  // Column definitions per sheet
  const FABRICATION_COLS: { key: keyof FabricationRow; label: string; width: string }[] = [
    { key: "item", label: "Items to be fabricated", width: "min-w-[280px]" },
    { key: "qty", label: "Qty needed", width: "min-w-[120px]" },
    { key: "status", label: "Status", width: "min-w-[140px]" },
    { key: "remark", label: "Remark", width: "min-w-[220px]" },
  ];

  const MATERIAL_COLS: { key: keyof MaterialRow; label: string; width: string }[] = [
    { key: "itemNo", label: "Item no", width: "min-w-[70px]" },
    { key: "description", label: "Description", width: "min-w-[260px]" },
    { key: "required", label: "Required As per Drawing", width: "min-w-[160px]" },
    { key: "arrived", label: "Material Arrived", width: "min-w-[140px]" },
    { key: "pending", label: "Pending Material", width: "min-w-[140px]" },
  ];

  const TOOL_COLS: { key: keyof ToolRow; label: string; width: string }[] = [
    { key: "itemName", label: "Item Name", width: "min-w-[260px]" },
    { key: "status", label: "Status", width: "min-w-[140px]" },
  ];

  // Cell Value Getter
  const getCellValue = useCallback(
    (sheet: "fabrication" | "material" | "tools", rowIdx: number, colIdx: number): string => {
      if (sheet === "fabrication") {
        const r = data.fabrication[rowIdx];
        if (!r) return "";
        const col = FABRICATION_COLS[colIdx];
        return col ? (r as any)[col.key] || "" : "";
      }
      if (sheet === "material") {
        const r = data.materials[rowIdx];
        if (!r) return "";
        const col = MATERIAL_COLS[colIdx];
        return col ? String((r as any)[col.key] || "") : "";
      }
      if (sheet === "tools") {
        const r = data.tools[rowIdx];
        if (!r) return "";
        const col = TOOL_COLS[colIdx];
        return col ? (r as any)[col.key] || "" : "";
      }
      return "";
    },
    [data]
  );

  // Cell Coordinate Address string (e.g. A1, B3)
  const cellAddress = useMemo(() => {
    if (!selectedCell) return "A1";
    const { rowIdx, colIdx } = selectedCell;
    const colLetter = String.fromCharCode(65 + Math.max(0, colIdx));
    return `${colLetter}${rowIdx + 1}`;
  }, [selectedCell]);

  // Sync formula bar with active selected cell
  useEffect(() => {
    if (!selectedCell) return;
    const val = getCellValue(selectedCell.sheet, selectedCell.rowIdx, selectedCell.colIdx);
    setFormulaValue(val);
    if (!editingCell) {
      setInlineValue(val);
    }
  }, [selectedCell, editingCell, getCellValue]);

  // Check if cell is within current selection rectangle
  const isCellSelected = (sheet: "fabrication" | "material" | "tools", rowIdx: number, colIdx: number) => {
    if (!selectionRange || selectionRange.sheet !== sheet) return false;
    const minR = Math.min(selectionRange.startRow, selectionRange.endRow);
    const maxR = Math.max(selectionRange.startRow, selectionRange.endRow);
    const minC = Math.min(selectionRange.startCol, selectionRange.endCol);
    const maxC = Math.max(selectionRange.startCol, selectionRange.endCol);
    return rowIdx >= minR && rowIdx <= maxR && colIdx >= minC && colIdx <= maxC;
  };

  // Check if cell is the primary active focus
  const isPrimaryActive = (sheet: "fabrication" | "material" | "tools", rowIdx: number, colIdx: number) => {
    return selectedCell?.sheet === sheet && selectedCell.rowIdx === rowIdx && selectedCell.colIdx === colIdx;
  };

  // Commit updated value to sheet
  const commitValue = (sheet: "fabrication" | "material" | "tools", rowIdx: number, colIdx: number, val: string) => {
    pushHistory();
    const audit: CellAudit = { updatedBy: currentUserName, updatedAt: getNowFormatted() };

    setData((prev) => {
      if (sheet === "fabrication") {
        const colKey = FABRICATION_COLS[colIdx]?.key;
        if (!colKey) return prev;
        const copy = [...prev.fabrication];
        if (copy[rowIdx]) {
          copy[rowIdx] = {
            ...copy[rowIdx],
            [colKey]: val,
            audit: { ...(copy[rowIdx].audit || {}), [colKey]: audit },
          };
        }
        return { ...prev, fabrication: copy };
      }
      if (sheet === "material") {
        const colKey = MATERIAL_COLS[colIdx]?.key;
        if (!colKey) return prev;
        const copy = [...prev.materials];
        if (copy[rowIdx]) {
          copy[rowIdx] = {
            ...copy[rowIdx],
            [colKey]: val,
            audit: { ...(copy[rowIdx].audit || {}), [colKey]: audit },
          };
        }
        return { ...prev, materials: copy };
      }
      if (sheet === "tools") {
        const colKey = TOOL_COLS[colIdx]?.key;
        if (!colKey) return prev;
        const copy = [...prev.tools];
        if (copy[rowIdx]) {
          copy[rowIdx] = {
            ...copy[rowIdx],
            [colKey]: val,
            audit: { ...(copy[rowIdx].audit || {}), [colKey]: audit },
          };
        }
        return { ...prev, tools: copy };
      }
      return prev;
    });

    setEditingCell(null);
  };

  // Start in-place editing (Double Click or Enter)
  const startEditing = (sheet: "fabrication" | "material" | "tools", rowIdx: number, colIdx: number, initialText?: string) => {
    const current = initialText !== undefined ? initialText : getCellValue(sheet, rowIdx, colIdx);
    setSelectedCell({ sheet, rowIdx, colIdx });
    setSelectionRange({ sheet, startRow: rowIdx, startCol: colIdx, endRow: rowIdx, endCol: colIdx });
    setEditingCell({ sheet, rowIdx, colIdx });
    setInlineValue(current);
    setFormulaValue(current);
  };

  // Single Click on Cell
  const handleCellClick = (sheet: "fabrication" | "material" | "tools", rowIdx: number, colIdx: number, e: React.MouseEvent) => {
    if (editingCell) {
      commitValue(editingCell.sheet, editingCell.rowIdx, editingCell.colIdx, inlineValue);
    }

    if (e.shiftKey && selectedCell && selectedCell.sheet === sheet) {
      // Shift-click range expansion
      setSelectionRange({
        sheet,
        startRow: selectedCell.rowIdx,
        startCol: selectedCell.colIdx,
        endRow: rowIdx,
        endCol: colIdx,
      });
    } else {
      // Single click selects cell
      setSelectedCell({ sheet, rowIdx, colIdx });
      setSelectionRange({ sheet, startRow: rowIdx, startCol: colIdx, endRow: rowIdx, endCol: colIdx });
    }
  };

  // Mouse Down for Drag Selection
  const handleCellMouseDown = (sheet: "fabrication" | "material" | "tools", rowIdx: number, colIdx: number, e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left click
    if (editingCell && editingCell.rowIdx === rowIdx && editingCell.colIdx === colIdx) return;

    setIsDragging(true);
    if (!e.shiftKey) {
      setSelectedCell({ sheet, rowIdx, colIdx });
      setSelectionRange({ sheet, startRow: rowIdx, startCol: colIdx, endRow: rowIdx, endCol: colIdx });
    }
  };

  // Mouse Enter during Drag
  const handleCellMouseEnter = (sheet: "fabrication" | "material" | "tools", rowIdx: number, colIdx: number) => {
    if (!isDragging || !selectionRange || selectionRange.sheet !== sheet) return;
    setSelectionRange((prev) => (prev ? { ...prev, endRow: rowIdx, endCol: colIdx } : null));
  };

  // Select Entire Row by clicking row number (#)
  const handleRowHeaderClick = (sheet: "fabrication" | "material" | "tools", rowIdx: number, e: React.MouseEvent) => {
    const maxCols =
      sheet === "fabrication"
        ? FABRICATION_COLS.length - 1
        : sheet === "material"
        ? MATERIAL_COLS.length - 1
        : TOOL_COLS.length - 1;

    if (e.shiftKey && selectionRange && selectionRange.sheet === sheet) {
      setSelectionRange({
        sheet,
        startRow: selectionRange.startRow,
        startCol: 0,
        endRow: rowIdx,
        endCol: maxCols,
      });
    } else {
      setSelectedCell({ sheet, rowIdx, colIdx: 0 });
      setSelectionRange({
        sheet,
        startRow: rowIdx,
        startCol: 0,
        endRow: rowIdx,
        endCol: maxCols,
      });
    }
  };

  // Keyboard navigation & Excel shortcuts
  const handleGridKeyDown = (e: React.KeyboardEvent, sheet: "fabrication" | "material" | "tools") => {
    if (editingCell) {
      if (e.key === "Enter") {
        e.preventDefault();
        commitValue(editingCell.sheet, editingCell.rowIdx, editingCell.colIdx, inlineValue);
        const maxRows =
          sheet === "fabrication"
            ? data.fabrication.length
            : sheet === "material"
            ? data.materials.length
            : data.tools.length;
        if (editingCell.rowIdx < maxRows - 1) {
          const nextR = editingCell.rowIdx + 1;
          setSelectedCell({ sheet, rowIdx: nextR, colIdx: editingCell.colIdx });
          setSelectionRange({ sheet, startRow: nextR, startCol: editingCell.colIdx, endRow: nextR, endCol: editingCell.colIdx });
        }
      } else if (e.key === "Tab") {
        e.preventDefault();
        commitValue(editingCell.sheet, editingCell.rowIdx, editingCell.colIdx, inlineValue);
        const maxCols =
          sheet === "fabrication"
            ? FABRICATION_COLS.length
            : sheet === "material"
            ? MATERIAL_COLS.length
            : TOOL_COLS.length;
        if (editingCell.colIdx < maxCols - 1) {
          const nextC = editingCell.colIdx + 1;
          setSelectedCell({ sheet, rowIdx: editingCell.rowIdx, colIdx: nextC });
          setSelectionRange({ sheet, startRow: editingCell.rowIdx, startCol: nextC, endRow: editingCell.rowIdx, endCol: nextC });
        }
      } else if (e.key === "Escape") {
        setEditingCell(null);
      }
      return;
    }

    if (!selectedCell || selectedCell.sheet !== sheet) return;
    const { rowIdx, colIdx } = selectedCell;
    const maxRows =
      sheet === "fabrication"
        ? data.fabrication.length
        : sheet === "material"
        ? data.materials.length
        : data.tools.length;
    const maxCols =
      sheet === "fabrication"
        ? FABRICATION_COLS.length
        : sheet === "material"
        ? MATERIAL_COLS.length
        : TOOL_COLS.length;

    // Excel Navigation
    if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      startEditing(sheet, rowIdx, colIdx);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (rowIdx < maxRows - 1) {
        setSelectedCell({ sheet, rowIdx: rowIdx + 1, colIdx });
        setSelectionRange({ sheet, startRow: rowIdx + 1, startCol: colIdx, endRow: rowIdx + 1, endCol: colIdx });
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (rowIdx > 0) {
        setSelectedCell({ sheet, rowIdx: rowIdx - 1, colIdx });
        setSelectionRange({ sheet, startRow: rowIdx - 1, startCol: colIdx, endRow: rowIdx - 1, endCol: colIdx });
      }
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (colIdx < maxCols - 1) {
        setSelectedCell({ sheet, rowIdx, colIdx: colIdx + 1 });
        setSelectionRange({ sheet, startRow: rowIdx, startCol: colIdx + 1, endRow: rowIdx, endCol: colIdx + 1 });
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (colIdx > 0) {
        setSelectedCell({ sheet, rowIdx, colIdx: colIdx - 1 });
        setSelectionRange({ sheet, startRow: rowIdx, startCol: colIdx - 1, endRow: rowIdx, endCol: colIdx - 1 });
      }
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      // Clear all cells in selection range
      if (selectionRange && selectionRange.sheet === sheet) {
        pushHistory();
        const minR = Math.min(selectionRange.startRow, selectionRange.endRow);
        const maxR = Math.max(selectionRange.startRow, selectionRange.endRow);
        const minC = Math.min(selectionRange.startCol, selectionRange.endCol);
        const maxC = Math.max(selectionRange.startCol, selectionRange.endCol);
        const audit: CellAudit = { updatedBy: currentUserName, updatedAt: getNowFormatted() };

        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            commitValue(sheet, r, c, "");
          }
        }
        showToast("Cleared selected cell(s).");
      }
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Direct typing into selected cell like Excel
      startEditing(sheet, rowIdx, colIdx, e.key);
    }
  };

  // Copy selected range to clipboard (Ctrl+C / Copy button)
  const handleCopySelection = useCallback(() => {
    if (!selectionRange) return;
    const { sheet, startRow, startCol, endRow, endCol } = selectionRange;
    const minR = Math.min(startRow, endRow);
    const maxR = Math.max(startRow, endRow);
    const minC = Math.min(startCol, endCol);
    const maxC = Math.max(startCol, endCol);

    const lines: string[] = [];
    for (let r = minR; r <= maxR; r++) {
      const rowVals: string[] = [];
      for (let c = minC; c <= maxC; c++) {
        rowVals.push(getCellValue(sheet, r, c));
      }
      lines.push(rowVals.join("\t"));
    }
    const text = lines.join("\r\n");
    navigator.clipboard.writeText(text);
    const totalCells = (maxR - minR + 1) * (maxC - minC + 1);
    showToast(`Copied ${maxR - minR + 1} row(s) (${totalCells} cells) to clipboard.`);
  }, [selectionRange, getCellValue]);

  // Paste from clipboard into range starting at selected cell
  const handleSheetPaste = (e: React.ClipboardEvent, sheet: "fabrication" | "material" | "tools") => {
    const pasteText = e.clipboardData.getData("text/plain");
    if (!pasteText) return;

    const lines = pasteText.split(/\r\n|\n|\r/).filter((l) => l.length > 0);
    if (lines.length === 0) return;

    e.preventDefault();
    pushHistory();
    const newAudit: CellAudit = { updatedBy: currentUserName, updatedAt: getNowFormatted() };

    const startRowIdx = selectionRange?.sheet === sheet ? Math.min(selectionRange.startRow, selectionRange.endRow) : 0;
    const startColIdx = selectionRange?.sheet === sheet ? Math.min(selectionRange.startCol, selectionRange.endCol) : 0;

    if (sheet === "fabrication") {
      const colKeys: (keyof FabricationRow)[] = ["item", "qty", "status", "remark"];
      setData((prev) => {
        const copy = [...prev.fabrication];
        lines.forEach((line, rOffset) => {
          const targetRowIdx = startRowIdx + rOffset;
          if (targetRowIdx >= copy.length) {
            copy.push({
              id: `f_pasted_${Date.now()}_${rOffset}`,
              item: "",
              qty: "",
              status: "",
              remark: "",
              audit: {},
            });
          }
          const rowObj = { ...copy[targetRowIdx] };
          const rowAudit = { ...(rowObj.audit || {}) };
          const vals = line.split("\t");

          vals.forEach((v, cOffset) => {
            const cIdx = startColIdx + cOffset;
            if (cIdx < colKeys.length) {
              const field = colKeys[cIdx];
              (rowObj as any)[field] = v.trim();
              rowAudit[field as string] = newAudit;
            }
          });
          rowObj.audit = rowAudit;
          copy[targetRowIdx] = rowObj;
        });
        return { ...prev, fabrication: copy };
      });
      showToast(`Pasted ${lines.length} rows into Fabrication Details.`);
    } else if (sheet === "material") {
      const colKeys: (keyof MaterialRow)[] = ["itemNo", "description", "required", "arrived", "pending"];
      setData((prev) => {
        const copy = [...prev.materials];
        lines.forEach((line, rOffset) => {
          const targetRowIdx = startRowIdx + rOffset;
          if (targetRowIdx >= copy.length) {
            copy.push({
              id: `m_pasted_${Date.now()}_${rOffset}`,
              itemNo: copy.length + 1,
              description: "",
              required: "",
              arrived: "",
              pending: "",
              audit: {},
            });
          }
          const rowObj = { ...copy[targetRowIdx] };
          const rowAudit = { ...(rowObj.audit || {}) };
          const vals = line.split("\t");

          vals.forEach((v, cOffset) => {
            const cIdx = startColIdx + cOffset;
            if (cIdx < colKeys.length) {
              const field = colKeys[cIdx];
              (rowObj as any)[field] = v.trim();
              rowAudit[field as string] = newAudit;
            }
          });
          rowObj.audit = rowAudit;
          copy[targetRowIdx] = rowObj;
        });
        return { ...prev, materials: copy };
      });
      showToast(`Pasted ${lines.length} rows into Material List.`);
    } else if (sheet === "tools") {
      const colKeys: (keyof ToolRow)[] = ["itemName", "status"];
      setData((prev) => {
        const copy = [...prev.tools];
        lines.forEach((line, rOffset) => {
          const targetRowIdx = startRowIdx + rOffset;
          if (targetRowIdx >= copy.length) {
            copy.push({
              id: `t_pasted_${Date.now()}_${rOffset}`,
              itemName: "",
              status: "",
              audit: {},
            });
          }
          const rowObj = { ...copy[targetRowIdx] };
          const rowAudit = { ...(rowObj.audit || {}) };
          const vals = line.split("\t");

          vals.forEach((v, cOffset) => {
            const cIdx = startColIdx + cOffset;
            if (cIdx < colKeys.length) {
              const field = colKeys[cIdx];
              (rowObj as any)[field] = v.trim();
              rowAudit[field as string] = newAudit;
            }
          });
          rowObj.audit = rowAudit;
          copy[targetRowIdx] = rowObj;
        });
        return { ...prev, tools: copy };
      });
      showToast(`Pasted ${lines.length} rows into Tools Required.`);
    }
  };

  // Row Manipulation helpers
  const addRow = (sheet: "fabrication" | "material" | "tools", atIdx?: number, isAbove = false) => {
    pushHistory();
    if (sheet === "fabrication") {
      const newRow: FabricationRow = { id: `f_${Date.now()}`, item: "", qty: "", status: "", remark: "", audit: {} };
      setData((prev) => {
        const copy = [...prev.fabrication];
        const idx = atIdx !== undefined ? (isAbove ? atIdx : atIdx + 1) : copy.length;
        copy.splice(idx, 0, newRow);
        return { ...prev, fabrication: copy };
      });
    } else if (sheet === "material") {
      const newRow: MaterialRow = { id: `m_${Date.now()}`, itemNo: data.materials.length + 1, description: "", required: "", arrived: "", pending: "", audit: {} };
      setData((prev) => {
        const copy = [...prev.materials];
        const idx = atIdx !== undefined ? (isAbove ? atIdx : atIdx + 1) : copy.length;
        copy.splice(idx, 0, newRow);
        return { ...prev, materials: copy };
      });
    } else if (sheet === "tools") {
      const newRow: ToolRow = { id: `t_${Date.now()}`, itemName: "", status: "", audit: {} };
      setData((prev) => {
        const copy = [...prev.tools];
        const idx = atIdx !== undefined ? (isAbove ? atIdx : atIdx + 1) : copy.length;
        copy.splice(idx, 0, newRow);
        return { ...prev, tools: copy };
      });
    }
    setContextMenu(null);
    showToast("Inserted new row.");
  };

  const deleteRow = (sheet: "fabrication" | "material" | "tools", targetIdx: number) => {
    pushHistory();
    if (sheet === "fabrication") {
      setData((prev) => ({ ...prev, fabrication: prev.fabrication.filter((_, idx) => idx !== targetIdx) }));
    } else if (sheet === "material") {
      setData((prev) => ({ ...prev, materials: prev.materials.filter((_, idx) => idx !== targetIdx) }));
    } else if (sheet === "tools") {
      setData((prev) => ({ ...prev, tools: prev.tools.filter((_, idx) => idx !== targetIdx) }));
    }
    setContextMenu(null);
    showToast("Deleted row.");
  };

  // Full Multi-Sheet Excel (.xlsx) Export
  const handleExportExcel = () => {
    try {
      const wb = XLSX.utils.book_new();

      const wsFab = XLSX.utils.json_to_sheet(
        data.fabrication.map((r, i) => ({
          "#": i + 1,
          "Items to be fabricated": r.item,
          "Qty needed": r.qty,
          "Status": r.status,
          "Remark": r.remark,
          "Last Modified By": r.audit?.item?.updatedBy || "",
          "Last Modified Time": r.audit?.item?.updatedAt || "",
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsFab, "Fabrication Details");

      const wsMat = XLSX.utils.json_to_sheet(
        data.materials.map((r) => ({
          "Item no": r.itemNo,
          "Description": r.description,
          "Required As per Drawing": r.required,
          "Material Arrived": r.arrived,
          "Pending Material": r.pending,
          "Last Modified By": r.audit?.description?.updatedBy || "",
          "Last Modified Time": r.audit?.description?.updatedAt || "",
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsMat, "Material List");

      const wsTool = XLSX.utils.json_to_sheet(
        data.tools.map((r, i) => ({
          "#": i + 1,
          "Item Name": r.itemName,
          "Status": r.status,
          "Last Modified By": r.audit?.itemName?.updatedBy || "",
          "Last Modified Time": r.audit?.itemName?.updatedAt || "",
        }))
      );
      XLSX.utils.book_append_sheet(wb, wsTool, "Tools Required");

      XLSX.writeFile(wb, `${project?.company || "Project"}_${project?.jobName || "Worksheets"}.xlsx`);
      showToast("Exported multi-sheet Excel (.xlsx) file!");
    } catch (err) {
      console.error("Excel export error", err);
      showToast("Failed to export Excel file.");
    }
  };

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4 select-text animate-in fade-in duration-150"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div
        onClick={(e) => {
          e.stopPropagation();
          setContextMenu(null);
        }}
        onMouseDown={(e) => e.stopPropagation()}
        className={`bg-white rounded-2xl shadow-2xl border border-slate-300 flex flex-col overflow-hidden transition-all duration-150 ${
          isFullScreen ? "w-full h-full rounded-none" : "w-full max-w-6xl max-h-[94vh] h-[860px]"
        }`}
      >
        {/* Toast Alert */}
        {toastMsg && (
          <div className="absolute top-4 right-16 z-50 bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xl flex items-center gap-1.5 animate-in fade-in slide-in-from-top-2">
            <Sparkles className="size-3.5 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* 1. TOP TITLE BAR (Excel Style) */}
        <div className="bg-[#0F2642] text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <FileSpreadsheet className="size-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm uppercase tracking-wide truncate">
                  {project.company}
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-white/10 text-slate-200 border border-white/10 shrink-0">
                  {project.status}
                </span>
                <span className="text-[11px] text-slate-300 truncate hidden md:inline">
                  • {project.jobName}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate">
                Supervisors: {project.supervisor || "Unassigned"} | Excel Selection, Drag to Range, Copy-Paste & Cell Audit
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Copy button */}
            <button
              type="button"
              onClick={handleCopySelection}
              className="px-2.5 py-1 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Copy selected cells/rows (Ctrl+C)"
            >
              <Copy className="size-3.5" />
              <span className="hidden sm:inline">Copy</span>
            </button>

            {/* Undo button */}
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="px-2.5 py-1 text-xs font-semibold bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Undo last change (Ctrl+Z)"
            >
              <Undo2 className="size-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>

            {/* Export Excel .xlsx */}
            <button
              type="button"
              onClick={handleExportExcel}
              className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
              title="Export all 3 sheets to Excel (.xlsx)"
            >
              <Download className="size-3.5" />
              <span>Export (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullScreen((prev) => !prev)}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
              title={isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullScreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-rose-600 rounded-lg transition-colors cursor-pointer ml-1"
              title="Close worksheet"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* 2. EXCEL FORMULA BAR & SHEET TOOLBAR */}
        <div className="bg-slate-100 border-b border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
          {/* Formula bar display */}
          <div className="flex items-center gap-2 flex-1 min-w-[280px]">
            <span className="px-2.5 py-0.5 bg-white border border-slate-300 rounded font-mono font-bold text-[11px] text-slate-700 shadow-2xs">
              {cellAddress}
            </span>
            <span className="text-slate-400 font-mono italic text-xs select-none">fx</span>
            <input
              type="text"
              value={formulaValue}
              onChange={(e) => setFormulaValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && selectedCell) {
                  e.preventDefault();
                  commitValue(selectedCell.sheet, selectedCell.rowIdx, selectedCell.colIdx, formulaValue);
                }
              }}
              placeholder="Single click to select cell, double click to edit, or edit via formula bar..."
              className="flex-1 bg-white border border-slate-200 rounded px-2.5 py-1 text-xs text-slate-800 shadow-2xs font-sans outline-none focus:border-emerald-500"
            />
          </div>

          {/* Quick action buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const targetSheet = activeTab === "all" ? "fabrication" : activeTab;
                const rIdx = selectedCell?.sheet === targetSheet ? selectedCell.rowIdx : undefined;
                addRow(targetSheet, rIdx, false);
              }}
              className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer"
              title="Add row below active cell"
            >
              <Plus className="size-3.5 stroke-[2.5] text-emerald-600" />
              <span>+ Row</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const targetSheet = activeTab === "all" ? "fabrication" : activeTab;
                if (selectedCell?.sheet === targetSheet) {
                  deleteRow(targetSheet, selectedCell.rowIdx);
                }
              }}
              disabled={!selectedCell}
              className="px-2 py-1 bg-white hover:bg-rose-50 border border-slate-300 text-rose-600 rounded font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer disabled:opacity-40"
              title="Delete active row"
            >
              <Trash2 className="size-3.5 text-rose-600" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        {/* 3. EXCEL SHEET TABS (Top Selection Bar) */}
        <div className="bg-slate-200/80 px-3 pt-2 flex items-center gap-1 border-b border-slate-300 shrink-0 overflow-x-auto">
          {/* TAB 1: Fabrication Details (Default Active) */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("fabrication");
              setSelectedCell({ sheet: "fabrication", rowIdx: 0, colIdx: 0 });
              setSelectionRange({ sheet: "fabrication", startRow: 0, startCol: 0, endRow: 0, endCol: 0 });
              setEditingCell(null);
            }}
            className={`px-3.5 py-1.5 rounded-t-lg font-bold text-xs flex items-center gap-2 transition-all cursor-pointer border-t border-x ${
              activeTab === "fabrication"
                ? "bg-white text-emerald-950 border-slate-300 shadow-xs border-b-2 border-b-emerald-600 font-extrabold"
                : "bg-slate-100 hover:bg-slate-50 text-slate-600 border-transparent"
            }`}
          >
            <span className="size-2 rounded-full bg-emerald-500" />
            <span>Fabrication Details</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full font-bold">
              {data.fabrication.length}
            </span>
          </button>

          {/* TAB 2: Material List */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("material");
              setSelectedCell({ sheet: "material", rowIdx: 0, colIdx: 0 });
              setSelectionRange({ sheet: "material", startRow: 0, startCol: 0, endRow: 0, endCol: 0 });
              setEditingCell(null);
            }}
            className={`px-3.5 py-1.5 rounded-t-lg font-bold text-xs flex items-center gap-2 transition-all cursor-pointer border-t border-x ${
              activeTab === "material"
                ? "bg-white text-blue-950 border-slate-300 shadow-xs border-b-2 border-b-blue-600 font-extrabold"
                : "bg-slate-100 hover:bg-slate-50 text-slate-600 border-transparent"
            }`}
          >
            <span className="size-2 rounded-full bg-blue-500" />
            <span>Material List</span>
            <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded-full font-bold">
              {data.materials.length}
            </span>
          </button>

          {/* TAB 3: Tools Required */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("tools");
              setSelectedCell({ sheet: "tools", rowIdx: 0, colIdx: 0 });
              setSelectionRange({ sheet: "tools", startRow: 0, startCol: 0, endRow: 0, endCol: 0 });
              setEditingCell(null);
            }}
            className={`px-3.5 py-1.5 rounded-t-lg font-bold text-xs flex items-center gap-2 transition-all cursor-pointer border-t border-x ${
              activeTab === "tools"
                ? "bg-white text-amber-950 border-slate-300 shadow-xs border-b-2 border-b-amber-500 font-extrabold"
                : "bg-slate-100 hover:bg-slate-50 text-slate-600 border-transparent"
            }`}
          >
            <span className="size-2 rounded-full bg-amber-500" />
            <span>Tools Required</span>
            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded-full font-bold">
              {data.tools.length}
            </span>
          </button>

          {/* TAB 4: View All 3 Side-by-Side */}
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-t-lg font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer border-t border-x ml-auto ${
              activeTab === "all"
                ? "bg-white text-slate-900 border-slate-300 shadow-xs font-bold"
                : "bg-slate-100 hover:bg-slate-50 text-slate-500 border-transparent"
            }`}
            title="View all 3 sheets side-by-side"
          >
            <Columns className="size-3.5" />
            <span>Side-by-Side</span>
          </button>
        </div>

        {/* 4. MAIN WORKSHEET GRID CONTENT */}
        <div className="flex-1 overflow-auto bg-slate-50 p-3 select-none">
          {/* TAB 1: FABRICATION DETAILS TABLE */}
          {(activeTab === "fabrication" || activeTab === "all") && (
            <div
              tabIndex={0}
              onKeyDown={(e) => handleGridKeyDown(e, "fabrication")}
              onPaste={(e) => handleSheetPaste(e, "fabrication")}
              onCopy={(e) => {
                e.preventDefault();
                handleCopySelection();
              }}
              className={`mb-6 bg-white rounded-xl border border-slate-300 shadow-xs overflow-hidden outline-none ${
                activeTab === "all" ? "w-full" : "max-w-5xl mx-auto"
              }`}
            >
              {/* Green Title Banner (Exact like image 2) */}
              <div className="bg-[#D6F5DE] border-b border-emerald-200 px-4 py-2 flex items-center justify-between">
                <h4 className="font-bold text-sm text-[#14532D] tracking-wide">
                  Fabrication Details
                </h4>
                <div className="flex items-center gap-2 text-xs text-emerald-800 font-medium">
                  <span>{data.fabrication.filter((r) => r.item.trim()).length} Items active</span>
                  <button
                    type="button"
                    onClick={() => addRow("fabrication")}
                    className="px-2 py-0.5 bg-white/80 hover:bg-white text-emerald-900 border border-emerald-300 rounded font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="size-3" />
                    <span>Row</span>
                  </button>
                </div>
              </div>

              {/* Editable Excel Grid */}
              <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
                <table className="w-full border-collapse text-xs text-slate-800">
                  <thead className="sticky top-0 z-10 bg-slate-100 border-b border-slate-300 font-bold text-slate-700 select-none shadow-2xs">
                    <tr>
                      <th className="w-10 py-1.5 px-2 text-center border-r border-slate-300 bg-slate-200/70">#</th>
                      {FABRICATION_COLS.map((col) => (
                        <th
                          key={col.key}
                          className={`py-2 px-3 text-left border-r border-slate-300 ${col.width}`}
                        >
                          {col.label}
                        </th>
                      ))}
                      <th className="w-10 py-2 px-1 text-center bg-slate-100">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.fabrication.map((row, rIdx) => {
                      const isRowSelected =
                        selectionRange?.sheet === "fabrication" &&
                        rIdx >= Math.min(selectionRange.startRow, selectionRange.endRow) &&
                        rIdx <= Math.max(selectionRange.startRow, selectionRange.endRow);

                      return (
                        <tr
                          key={row.id}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setContextMenu({ x: e.clientX, y: e.clientY, sheet: "fabrication", rowIdx: rIdx });
                          }}
                          className={`border-b border-slate-200 transition-colors group/row ${
                            isRowSelected ? "bg-emerald-50/50" : "hover:bg-slate-50/70 bg-white"
                          }`}
                        >
                          {/* Row Number Header (#) - Click to select whole row */}
                          <td
                            onClick={(e) => handleRowHeaderClick("fabrication", rIdx, e)}
                            className={`py-1.5 px-2 text-center font-mono text-[11px] border-r border-slate-300 cursor-pointer select-none font-semibold ${
                              isRowSelected
                                ? "bg-emerald-600 text-white"
                                : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                            }`}
                            title="Click to select entire row"
                          >
                            {rIdx + 1}
                          </td>

                          {/* Data Cells */}
                          {FABRICATION_COLS.map((col, cIdx) => {
                            const isSelected = isCellSelected("fabrication", rIdx, cIdx);
                            const isActive = isPrimaryActive("fabrication", rIdx, cIdx);
                            const isEditing =
                              editingCell?.sheet === "fabrication" &&
                              editingCell.rowIdx === rIdx &&
                              editingCell.colIdx === cIdx;
                            const cellVal = (row as any)[col.key] || "";
                            const auditItem = row.audit?.[col.key] || DEFAULT_AUDIT;

                            return (
                              <td
                                key={col.key}
                                onClick={(e) => handleCellClick("fabrication", rIdx, cIdx, e)}
                                onDoubleClick={() => startEditing("fabrication", rIdx, cIdx)}
                                onMouseDown={(e) => handleCellMouseDown("fabrication", rIdx, cIdx, e)}
                                onMouseEnter={() => handleCellMouseEnter("fabrication", rIdx, cIdx)}
                                className={`p-0 border-r border-slate-200 relative cursor-cell transition-all select-none ${
                                  isSelected
                                    ? "bg-emerald-100/70 text-emerald-950 font-medium"
                                    : ""
                                } ${
                                  isActive
                                    ? "ring-2 ring-emerald-600 bg-emerald-50/90 z-10"
                                    : ""
                                }`}
                              >
                                {isEditing ? (
                                  <input
                                    autoFocus
                                    type="text"
                                    value={inlineValue}
                                    onChange={(e) => setInlineValue(e.target.value)}
                                    onBlur={() => commitValue("fabrication", rIdx, cIdx, inlineValue)}
                                    className="w-full h-full px-2.5 py-1.5 font-medium text-slate-900 bg-white outline-none ring-2 ring-emerald-600 select-text"
                                  />
                                ) : (
                                  <div className="px-2.5 py-1.5 min-h-[30px] flex items-center justify-between text-xs truncate">
                                    <span className="truncate">{cellVal || "\u00A0"}</span>
                                    {/* Audit Info Button */}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveAuditInfo({
                                          x: e.clientX,
                                          y: e.clientY,
                                          title: `${col.label} #${rIdx + 1}`,
                                          audit: auditItem,
                                        });
                                      }}
                                      className="p-0.5 text-slate-400 hover:text-slate-800 rounded opacity-10 group-hover/row:opacity-75 transition-opacity cursor-pointer shrink-0 ml-1"
                                      title="Cell Audit Trail"
                                    >
                                      <Info className="size-2.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            );
                          })}

                          {/* Delete Action button */}
                          <td className="py-1 px-1 text-center bg-white">
                            <button
                              type="button"
                              onClick={() => deleteRow("fabrication", rIdx)}
                              className="text-slate-300 hover:text-rose-600 p-1 rounded opacity-20 group-hover/row:opacity-100 transition-opacity cursor-pointer"
                              title="Delete this row"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: MATERIAL LIST TABLE */}
          {(activeTab === "material" || activeTab === "all") && (
            <div
              tabIndex={0}
              onKeyDown={(e) => handleGridKeyDown(e, "material")}
              onPaste={(e) => handleSheetPaste(e, "material")}
              onCopy={(e) => {
                e.preventDefault();
                handleCopySelection();
              }}
              className={`mb-6 bg-white rounded-xl border border-slate-300 shadow-xs overflow-hidden outline-none ${
                activeTab === "all" ? "w-full" : "max-w-5xl mx-auto"
              }`}
            >
              {/* Blue Title Banner (Exact like image 1) */}
              <div className="bg-[#DCEAF7] border-b border-blue-200 px-4 py-2 flex items-center justify-between">
                <h4 className="font-bold text-sm text-[#1E3A8A] tracking-wide">
                  Material List
                </h4>
                <div className="flex items-center gap-2 text-xs text-blue-800 font-medium">
                  <span>{data.materials.filter((r) => r.description.trim()).length} Items listed</span>
                  <button
                    type="button"
                    onClick={() => addRow("material")}
                    className="px-2 py-0.5 bg-white/80 hover:bg-white text-blue-900 border border-blue-300 rounded font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="size-3" />
                    <span>Row</span>
                  </button>
                </div>
              </div>

              {/* Editable Material Grid */}
              <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
                <table className="w-full border-collapse text-xs text-slate-800">
                  <thead className="sticky top-0 z-10 bg-slate-100 border-b border-slate-300 font-bold text-slate-700 select-none shadow-2xs">
                    <tr>
                      <th className="w-10 py-1.5 px-2 text-center border-r border-slate-300 bg-slate-200/70">#</th>
                      {MATERIAL_COLS.map((col) => (
                        <th
                          key={col.key}
                          className={`py-2 px-3 text-left border-r border-slate-300 ${col.width}`}
                        >
                          {col.label}
                        </th>
                      ))}
                      <th className="w-10 py-2 px-1 text-center bg-slate-100">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.materials.map((row, rIdx) => {
                      const isRowSelected =
                        selectionRange?.sheet === "material" &&
                        rIdx >= Math.min(selectionRange.startRow, selectionRange.endRow) &&
                        rIdx <= Math.max(selectionRange.startRow, selectionRange.endRow);

                      return (
                        <tr
                          key={row.id}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setContextMenu({ x: e.clientX, y: e.clientY, sheet: "material", rowIdx: rIdx });
                          }}
                          className={`border-b border-slate-200 transition-colors group/row ${
                            isRowSelected ? "bg-blue-50/50" : "hover:bg-slate-50/70 bg-white"
                          }`}
                        >
                          {/* Row Number Header (#) */}
                          <td
                            onClick={(e) => handleRowHeaderClick("material", rIdx, e)}
                            className={`py-1.5 px-2 text-center font-mono text-[11px] border-r border-slate-300 cursor-pointer select-none font-semibold ${
                              isRowSelected
                                ? "bg-blue-600 text-white"
                                : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                            }`}
                            title="Click to select entire row"
                          >
                            {rIdx + 1}
                          </td>

                          {/* Data Cells */}
                          {MATERIAL_COLS.map((col, cIdx) => {
                            const isSelected = isCellSelected("material", rIdx, cIdx);
                            const isActive = isPrimaryActive("material", rIdx, cIdx);
                            const isEditing =
                              editingCell?.sheet === "material" &&
                              editingCell.rowIdx === rIdx &&
                              editingCell.colIdx === cIdx;
                            const cellVal = String((row as any)[col.key] || "");
                            const auditItem = row.audit?.[col.key] || DEFAULT_AUDIT;

                            return (
                              <td
                                key={col.key}
                                onClick={(e) => handleCellClick("material", rIdx, cIdx, e)}
                                onDoubleClick={() => startEditing("material", rIdx, cIdx)}
                                onMouseDown={(e) => handleCellMouseDown("material", rIdx, cIdx, e)}
                                onMouseEnter={() => handleCellMouseEnter("material", rIdx, cIdx)}
                                className={`p-0 border-r border-slate-200 relative cursor-cell transition-all select-none ${
                                  isSelected
                                    ? "bg-blue-100/70 text-blue-950 font-medium"
                                    : ""
                                } ${
                                  isActive
                                    ? "ring-2 ring-blue-600 bg-blue-50/90 z-10"
                                    : ""
                                }`}
                              >
                                {isEditing ? (
                                  <input
                                    autoFocus
                                    type="text"
                                    value={inlineValue}
                                    onChange={(e) => setInlineValue(e.target.value)}
                                    onBlur={() => commitValue("material", rIdx, cIdx, inlineValue)}
                                    className="w-full h-full px-2.5 py-1.5 font-medium text-slate-900 bg-white outline-none ring-2 ring-blue-600 select-text"
                                  />
                                ) : (
                                  <div className="px-2.5 py-1.5 min-h-[30px] flex items-center justify-between text-xs truncate">
                                    <span className="truncate">{cellVal || "\u00A0"}</span>
                                    {/* Audit Info Button */}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveAuditInfo({
                                          x: e.clientX,
                                          y: e.clientY,
                                          title: `${col.label} #${rIdx + 1}`,
                                          audit: auditItem,
                                        });
                                      }}
                                      className="p-0.5 text-slate-400 hover:text-slate-800 rounded opacity-10 group-hover/row:opacity-75 transition-opacity cursor-pointer shrink-0 ml-1"
                                      title="Cell Audit Trail"
                                    >
                                      <Info className="size-2.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            );
                          })}

                          {/* Delete Action button */}
                          <td className="py-1 px-1 text-center bg-white">
                            <button
                              type="button"
                              onClick={() => deleteRow("material", rIdx)}
                              className="text-slate-300 hover:text-rose-600 p-1 rounded opacity-20 group-hover/row:opacity-100 transition-opacity cursor-pointer"
                              title="Delete this row"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: TOOLS REQUIRED TABLE */}
          {(activeTab === "tools" || activeTab === "all") && (
            <div
              tabIndex={0}
              onKeyDown={(e) => handleGridKeyDown(e, "tools")}
              onPaste={(e) => handleSheetPaste(e, "tools")}
              onCopy={(e) => {
                e.preventDefault();
                handleCopySelection();
              }}
              className={`mb-6 bg-white rounded-xl border border-slate-300 shadow-xs overflow-hidden outline-none ${
                activeTab === "all" ? "w-full" : "max-w-2xl mx-auto"
              }`}
            >
              {/* Amber Title Banner (Exact like image 3) */}
              <div className="bg-[#FEF3C7] border-b border-amber-200 px-4 py-2 flex items-center justify-between">
                <h4 className="font-bold text-sm text-[#92400E] tracking-wide">
                  Tools Required
                </h4>
                <div className="flex items-center gap-2 text-xs text-amber-800 font-medium">
                  <span>{data.tools.filter((r) => r.itemName.trim()).length} Tools active</span>
                  <button
                    type="button"
                    onClick={() => addRow("tools")}
                    className="px-2 py-0.5 bg-white/80 hover:bg-white text-amber-900 border border-amber-300 rounded font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="size-3" />
                    <span>Row</span>
                  </button>
                </div>
              </div>

              {/* Editable Tools Grid */}
              <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
                <table className="w-full border-collapse text-xs text-slate-800">
                  <thead className="sticky top-0 z-10 bg-slate-100 border-b border-slate-300 font-bold text-slate-700 select-none shadow-2xs">
                    <tr>
                      <th className="w-10 py-1.5 px-2 text-center border-r border-slate-300 bg-slate-200/70">#</th>
                      {TOOL_COLS.map((col) => (
                        <th
                          key={col.key}
                          className={`py-2 px-3 text-left border-r border-slate-300 ${col.width}`}
                        >
                          {col.label}
                        </th>
                      ))}
                      <th className="w-10 py-2 px-1 text-center bg-slate-100">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.tools.map((row, rIdx) => {
                      const isRowSelected =
                        selectionRange?.sheet === "tools" &&
                        rIdx >= Math.min(selectionRange.startRow, selectionRange.endRow) &&
                        rIdx <= Math.max(selectionRange.startRow, selectionRange.endRow);

                      return (
                        <tr
                          key={row.id}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setContextMenu({ x: e.clientX, y: e.clientY, sheet: "tools", rowIdx: rIdx });
                          }}
                          className={`border-b border-slate-200 transition-colors group/row ${
                            isRowSelected ? "bg-amber-50/50" : "hover:bg-slate-50/70 bg-white"
                          }`}
                        >
                          {/* Row Number Header (#) */}
                          <td
                            onClick={(e) => handleRowHeaderClick("tools", rIdx, e)}
                            className={`py-1.5 px-2 text-center font-mono text-[11px] border-r border-slate-300 cursor-pointer select-none font-semibold ${
                              isRowSelected
                                ? "bg-amber-600 text-white"
                                : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                            }`}
                            title="Click to select entire row"
                          >
                            {rIdx + 1}
                          </td>

                          {/* Data Cells */}
                          {TOOL_COLS.map((col, cIdx) => {
                            const isSelected = isCellSelected("tools", rIdx, cIdx);
                            const isActive = isPrimaryActive("tools", rIdx, cIdx);
                            const isEditing =
                              editingCell?.sheet === "tools" &&
                              editingCell.rowIdx === rIdx &&
                              editingCell.colIdx === cIdx;
                            const cellVal = (row as any)[col.key] || "";
                            const auditItem = row.audit?.[col.key] || DEFAULT_AUDIT;

                            return (
                              <td
                                key={col.key}
                                onClick={(e) => handleCellClick("tools", rIdx, cIdx, e)}
                                onDoubleClick={() => startEditing("tools", rIdx, cIdx)}
                                onMouseDown={(e) => handleCellMouseDown("tools", rIdx, cIdx, e)}
                                onMouseEnter={() => handleCellMouseEnter("tools", rIdx, cIdx)}
                                className={`p-0 border-r border-slate-200 relative cursor-cell transition-all select-none ${
                                  isSelected
                                    ? "bg-amber-100/70 text-amber-950 font-medium"
                                    : ""
                                } ${
                                  isActive
                                    ? "ring-2 ring-amber-500 bg-amber-50/90 z-10"
                                    : ""
                                }`}
                              >
                                {isEditing ? (
                                  <input
                                    autoFocus
                                    type="text"
                                    value={inlineValue}
                                    onChange={(e) => setInlineValue(e.target.value)}
                                    onBlur={() => commitValue("tools", rIdx, cIdx, inlineValue)}
                                    className="w-full h-full px-2.5 py-1.5 font-medium text-slate-900 bg-white outline-none ring-2 ring-amber-500 select-text"
                                  />
                                ) : (
                                  <div className="px-2.5 py-1.5 min-h-[30px] flex items-center justify-between text-xs truncate">
                                    <span className="truncate">{cellVal || "\u00A0"}</span>
                                    {/* Audit Info Button */}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveAuditInfo({
                                          x: e.clientX,
                                          y: e.clientY,
                                          title: `${col.label} #${rIdx + 1}`,
                                          audit: auditItem,
                                        });
                                      }}
                                      className="p-0.5 text-slate-400 hover:text-slate-800 rounded opacity-10 group-hover/row:opacity-75 transition-opacity cursor-pointer shrink-0 ml-1"
                                      title="Cell Audit Trail"
                                    >
                                      <Info className="size-2.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            );
                          })}

                          {/* Delete Action button */}
                          <td className="py-1 px-1 text-center bg-white">
                            <button
                              type="button"
                              onClick={() => deleteRow("tools", rIdx)}
                              className="text-slate-300 hover:text-rose-600 p-1 rounded opacity-20 group-hover/row:opacity-100 transition-opacity cursor-pointer"
                              title="Delete this row"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* 5. BOTTOM STATUS & WORKSHEET BAR (Classic Excel bottom tab bar) */}
        <div className="bg-slate-100 border-t border-slate-200 px-4 py-2 flex items-center justify-between text-xs text-slate-600 shrink-0">
          <div className="flex items-center gap-3 overflow-x-auto">
            <span className="font-semibold text-slate-700 shrink-0">
              Excel Grid: Single-click to select • Double-click to edit • Drag to select block
            </span>
            <span className="text-slate-400 shrink-0">|</span>
            <span className="text-emerald-700 font-medium flex items-center gap-1 shrink-0">
              <Check className="size-3.5" />
              <span>Auto-saved</span>
            </span>
            <span className="text-slate-400 shrink-0">|</span>
            <span className="text-blue-700 font-medium flex items-center gap-1 shrink-0">
              <Info className="size-3" />
              <span>Audit ℹ records author & timestamp</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-[#0F2642] hover:bg-[#153457] text-white text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              Done / Close
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* ROW CONTEXT MENU (Right Click on Rows) */}
        {/* ================================================================= */}
        {contextMenu && (
          <div
            style={{ top: contextMenu.y, left: contextMenu.x }}
            className="fixed z-50 bg-white border border-slate-200 rounded-xl shadow-2xl p-1.5 w-48 text-xs font-semibold space-y-1 animate-in fade-in duration-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => addRow(contextMenu.sheet, contextMenu.rowIdx, true)}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-slate-100 flex items-center gap-2 cursor-pointer text-slate-700"
            >
              <ArrowUp className="size-3.5 text-emerald-600" />
              <span>Insert Row Above</span>
            </button>

            <button
              type="button"
              onClick={() => addRow(contextMenu.sheet, contextMenu.rowIdx, false)}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-slate-100 flex items-center gap-2 cursor-pointer text-slate-700"
            >
              <ArrowDown className="size-3.5 text-emerald-600" />
              <span>Insert Row Below</span>
            </button>

            <button
              type="button"
              onClick={() => {
                handleCopySelection();
                setContextMenu(null);
              }}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-slate-100 flex items-center gap-2 cursor-pointer text-slate-700"
            >
              <Copy className="size-3.5 text-blue-600" />
              <span>Copy Selected (Ctrl+C)</span>
            </button>

            <div className="border-t border-slate-100 my-1" />

            <button
              type="button"
              onClick={() => deleteRow(contextMenu.sheet, contextMenu.rowIdx)}
              className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-rose-50 flex items-center gap-2 cursor-pointer text-rose-600"
            >
              <Trash2 className="size-3.5" />
              <span>Delete Row</span>
            </button>

            <button
              type="button"
              onClick={() => setContextMenu(null)}
              className="w-full text-left px-2.5 py-1 rounded-md text-slate-400 hover:bg-slate-100 text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* CELL AUDIT INFO POPOVER */}
        {/* ================================================================= */}
        {activeAuditInfo && (
          <div
            style={{
              top: Math.min(activeAuditInfo.y + 8, window.innerHeight - 150),
              left: Math.min(activeAuditInfo.x + 8, window.innerWidth - 280),
            }}
            className="fixed z-50 bg-slate-900 text-white rounded-xl shadow-2xl p-3 w-64 text-xs space-y-2 border border-slate-800 animate-in fade-in zoom-in-95 duration-100 select-text"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-700 pb-1.5">
              <span className="font-bold text-slate-200 truncate">Cell Audit History</span>
              <button
                type="button"
                onClick={() => setActiveAuditInfo(null)}
                className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-emerald-400 font-semibold truncate">
              {activeAuditInfo.title}
            </p>
            <div className="space-y-1 text-[11px] text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-400">Edited by:</span>
                <span className="text-white font-medium truncate">{activeAuditInfo.audit.updatedBy}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="size-3 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-400">Time:</span>
                <span className="text-white font-medium">{activeAuditInfo.audit.updatedAt}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
