import React, { useEffect, useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Download, Database, CheckCircle, AlertCircle, RefreshCw, HardDrive } from 'lucide-react';

interface DbStatus {
  engine: string;
  fileSizeBytes: number;
  tables: Record<string, number>;
}

export const AdminDatabaseBackup: React.FC = () => {
  const { getDatabaseStatus, downloadDatabaseBackup } = useCMS();
  const [status, setStatus] = useState<DbStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [exported, setExported] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchStatus = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getDatabaseStatus();
      setStatus(data);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to inspect database status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleDownloadBackup = async () => {
    setDownloading(true);
    setErrorMsg('');
    setExported(false);
    try {
      const backup = await downloadDatabaseBackup();
      const jsonStr = JSON.stringify(backup, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `north-haven-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setExported(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to generate database backup.');
    } finally {
      setDownloading(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-white p-6 border border-[#EAE3D7] rounded-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#2F2D2A] text-[#B4925A] rounded-xl">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold uppercase text-[#2F2D2A]">
                DATABASE &amp; SYSTEM BACKUP
              </h2>
              <p className="text-xs text-[#7A7165]">
                Live SQLite WAL database engine powered by Node.js + Express REST API.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchStatus}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold uppercase tracking-wider border border-[#E5DDD0] rounded-lg hover:bg-[#F3EFE8] text-[#5C554C] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Counts</span>
          </button>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {status && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 p-4 bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg text-xs">
              <div className="flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#B4925A]" />
                <span className="font-bold text-[#5C554C] uppercase">Engine:</span>
                <span className="font-mono text-[#2F2D2A]">{status.engine}</span>
              </div>
              <div className="text-[#C7BEB2]">|</div>
              <div>
                <span className="font-bold text-[#5C554C] uppercase">Database File Size: </span>
                <span className="font-mono text-[#2F2D2A]">{formatSize(status.fileSizeBytes)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {Object.entries(status.tables || {}).map(([tableName, count]) => (
                <div key={tableName} className="p-3 bg-[#FAF8F4] border border-[#EAE3D7] rounded-lg">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#7A7165]">
                    {tableName.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div className="text-xl font-bold text-[#2F2D2A] mt-1 font-mono">{count}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3 pt-2 border-t border-[#F3EFE8]">
          <button
            type="button"
            onClick={handleDownloadBackup}
            disabled={downloading}
            className="bg-[#2F2D2A] hover:bg-[#B4925A] hover:text-white text-white font-bold px-6 py-3 text-xs tracking-wider uppercase transition-all rounded-lg shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-[#B4925A]" />
            <span>{downloading ? 'EXPORTING SNAPSHOT...' : 'DOWNLOAD FULL JSON BACKUP'}</span>
          </button>

          {exported && (
            <div className="text-emerald-700 font-bold text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>Full store backup downloaded cleanly.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
