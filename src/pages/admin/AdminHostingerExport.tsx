import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Download, Server, Database, Code, CheckCircle, AlertCircle } from 'lucide-react';

export const AdminHostingerExport: React.FC = () => {
  const { exportHostingerPackage } = useCMS();
  const [downloading, setDownloading] = useState(false);
  const [exported, setExported] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleDownloadHostingerPackage = async () => {
    setDownloading(true);
    setErrorMsg('');

    try {
      const data = await exportHostingerPackage();
      const sqlContent = data.sqlDump || data.sqlSchemaDump || '';
      const phpContent = data.phpApiIndex || data.phpApiSkeleton || '';

      if (sqlContent) {
        const sqlBlob = new Blob([sqlContent], { type: 'text/plain;charset=utf-8' });
        const sqlUrl = URL.createObjectURL(sqlBlob);
        const a1 = document.createElement('a');
        a1.href = sqlUrl;
        a1.download = 'north_haven_production.sql';
        a1.click();
        URL.revokeObjectURL(sqlUrl);
      }

      if (phpContent) {
        setTimeout(() => {
          const phpBlob = new Blob([phpContent], { type: 'text/plain;charset=utf-8' });
          const phpUrl = URL.createObjectURL(phpBlob);
          const a2 = document.createElement('a');
          a2.href = phpUrl;
          a2.download = 'api_index.php';
          a2.click();
          URL.revokeObjectURL(phpUrl);
        }, 400);
      }

      setExported(true);
    } catch (err: any) {
      console.error('Failed to export Hostinger package:', err);
      setErrorMsg(err?.message || 'Failed to generate deployment export package.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="bg-white p-6 border border-stone-200 rounded-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#1a1d20] text-[#c5a880] rounded-sm">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold uppercase text-stone-900">
              HOSTINGER SHARED HOSTING DEPLOYMENT
            </h2>
            <p className="text-xs text-stone-500">
              Export the canonical MySQL production schema and PHP 8+ REST API handler for Apache / Hostinger.
            </p>
          </div>
        </div>

        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xs text-xs space-y-2">
          <h4 className="font-bold flex items-center gap-1.5 uppercase">
            <Database className="w-4 h-4 text-amber-700" />
            Hostinger Static Frontend + PHP + MySQL Architecture
          </h4>
          <p className="leading-relaxed">
            Downloads <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">north_haven_production.sql</code> (all 10 MySQL tables and initial showroom records) alongside <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">api/index.php</code>.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="space-y-3 pt-2">
          <button
            type="button"
            onClick={handleDownloadHostingerPackage}
            disabled={downloading}
            className="bg-[#1a1d20] hover:bg-[#c5a880] hover:text-stone-950 text-white font-bold px-6 py-3 text-xs tracking-wider uppercase transition-all rounded-xs shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-[#c5a880]" />
            <span>{downloading ? 'GENERATING DEPLOYMENT FILES...' : 'DOWNLOAD HOSTINGER SQL + PHP DEPLOYMENT PACKAGE'}</span>
          </button>

          {exported && (
            <div className="text-emerald-700 font-bold text-xs flex items-center gap-2 pt-2">
              <CheckCircle className="w-4 h-4" />
              <span>Package generated! Check your downloads for <code className="font-mono">north_haven_production.sql</code> and <code className="font-mono">api_index.php</code>.</span>
            </div>
          )}
        </div>
      </div>

      {/* Instructions Card */}
      <div className="bg-white p-6 border border-stone-200 rounded-sm space-y-4 text-xs">
        <h3 className="font-serif font-bold text-base uppercase text-stone-900 flex items-center gap-2">
          <Code className="w-4 h-4 text-[#c5a880]" />
          HOSTINGER DEPLOYMENT STEPS
        </h3>

        <ol className="list-decimal pl-5 space-y-3 text-stone-700 leading-relaxed">
          <li>
            <strong>Import Database:</strong> Log into Hostinger hPanel → MySQL Databases → phpMyAdmin → select database <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">u463894253_NorthHavenCa2</code> and import <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">database/north_haven_production.sql</code>.
          </li>
          <li>
            <strong>Upload PHP Backend &amp; Apache Config:</strong> Upload <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">api/</code>, <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">api.php</code>, and <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">.htaccess</code> to <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">public_html/</code>. Configure <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">api/config.local.php</code> on the server with <code className="bg-stone-100 px-1 py-0.5 rounded font-mono">DB_PASS</code> and <code className="bg-stone-100 px-1 py-0.5 rounded font-mono">GEMINI_API_KEY</code> (host <code className="font-mono">127.0.0.1:3306</code>, user <code className="font-mono">u463894253_northhavenca</code>).
          </li>
          <li>
            <strong>Build Static Frontend:</strong> Run <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">npm run build</code> and upload everything inside <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">dist/</code> directly into <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-900">public_html/</code>.
          </li>
        </ol>
      </div>
    </div>
  );
};
