import { useRef } from "react";

interface Props {
  from: string;
  to: string;
  search: string;
  minDate: string;
  maxDate: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
  onSearchChange: (v: string) => void;
  onReset: () => void;
  onClearData: () => void;
  onAddFile: (file: File) => void;
  onExportCsv: () => void;
}

export function Filters({
  from,
  to,
  search,
  minDate,
  maxDate,
  onFromChange,
  onToChange,
  onSearchChange,
  onReset,
  onClearData,
  onAddFile,
  onExportCsv,
}: Props) {
  const addFileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="toolbar">
      <div className="field">
        <label htmlFor="from">Periodo de</label>
        <input
          id="from"
          type="date"
          value={from}
          min={minDate}
          max={to || maxDate}
          onChange={(e) => onFromChange(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="to">ate</label>
        <input
          id="to"
          type="date"
          value={to}
          min={from || minDate}
          max={maxDate}
          onChange={(e) => onToChange(e.target.value)}
        />
      </div>
      <div className="field" style={{ minWidth: 220 }}>
        <label htmlFor="search">Cliente</label>
        <input
          id="search"
          type="text"
          placeholder="Buscar cliente..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="spacer" />
      <button className="btn" onClick={onReset}>
        Limpar filtros
      </button>
      <button className="btn" onClick={onExportCsv}>
        Exportar CSV
      </button>
      <button className="btn" onClick={() => addFileInputRef.current?.click()}>
        Adicionar arquivo
      </button>
      <input
        ref={addFileInputRef}
        type="file"
        accept="application/pdf"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onAddFile(file);
          e.target.value = "";
        }}
      />
      <button className="btn" onClick={onClearData}>
        Novo arquivo
      </button>
    </div>
  );
}
