import { FileText, FolderOpen } from 'lucide-react';

export interface WorkspaceFileItem {
  path: string;
  status: 'ready' | 'pending';
  description: string;
}

interface WorkspacePanelProps {
  files: WorkspaceFileItem[];
}

export default function WorkspacePanel({ files }: WorkspacePanelProps) {
  return (
    <section className="card">
      <div className="relative z-10 mb-5">
        <p className="page-eyebrow">Artifacts</p>
        <h2 className="mt-2 text-lg font-extrabold text-[#F7F1E6]">Workspace</h2>
      </div>

      <div className="relative z-10 space-y-3">
        {files.map((file) => (
          <div key={file.path} className="flex items-start gap-3 rounded-lg border border-[#263244] bg-[#0D141E] p-3">
            <div className="metric-icon h-9 w-9">
              {file.status === 'ready' ? <FileText className="h-4 w-4" /> : <FolderOpen className="h-4 w-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs font-bold text-[#E0C46A]">{file.path}</p>
              <p className="mt-1 text-xs leading-5 text-[#8B98AA]">{file.description}</p>
            </div>
            <span className={`badge ${file.status === 'ready' ? 'status-success' : ''}`}>
              {file.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
