type Props = { className?: string };

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
};

export const NoteIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);

export const ChecklistIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" />
  </svg>
);

export const ImageIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="1.5" />
    <path d="M21 16l-5-5-9 9" />
  </svg>
);

export const PdfIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    <path d="M9 14h1.5a1 1 0 0 1 0 2H9v2M13 14v4M13 16h1.5" />
  </svg>
);

export const ExportIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
  </svg>
);

export const PaletteIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <rect x="3" y="6" width="18" height="13" rx="2" />
    <path d="M8 10h8M8 14h5" />
  </svg>
);

export const PlusIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const TrashIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
  </svg>
);

export const CursorIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M5 3l6 18 2.5-7.5L21 11z" />
  </svg>
);

export const PenIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l4 4" />
  </svg>
);

export const EraserIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M4 16l8-8 7 7-5 5H8l-4-4zM11 9l6 6" />
  </svg>
);

export const UndoIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <path d="M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2" />
  </svg>
);
export const ArchiveIcon = ({ className }: Props) => (
  <svg {...base} className={className}>
    <rect x="3" y="4" width="18" height="4" rx="1" />
    <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
    <path d="M10 12h4" />
  </svg>
);