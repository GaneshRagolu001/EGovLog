// src/pages/LogDetail.jsx
// Replace the entire file with this updated version

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api/axios';

export default function LogDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const [log, setLog]           = useState(null);
  const [loading, setLoading]   = useState(true);
  const [aiSolution, setAiSolution]   = useState('');
  const [aiLoading, setAiLoading]     = useState(false);
  const [aiError, setAiError]         = useState('');
  const [aiRequested, setAiRequested] = useState(false);

  useEffect(() => {
    api.get(`/logs/${id}`)
      .then(res => setLog(res.data))
      .catch(() => navigate('/logs'))
      .finally(() => setLoading(false));
  }, [id]);

  const fetchAiSolution = async () => {
    setAiLoading(true);
    setAiError('');
    setAiRequested(true);
    try {
      const res = await api.get(`/logs/${id}/ai-solution`);
      setAiSolution(res.data.solution);
    } catch (err) {
      setAiError(err.response?.data?.error ?? 'AI service unavailable. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const severityColors = {
    CRITICAL: 'border-red-500 bg-red-500/5',
    HIGH:     'border-orange-500 bg-orange-500/5',
    MEDIUM:   'border-yellow-500 bg-yellow-500/5',
    LOW:      'border-green-500 bg-green-500/5',
  };
  const severityText = {
    CRITICAL: 'text-red-400', HIGH: 'text-orange-400',
    MEDIUM:   'text-yellow-400', LOW: 'text-green-400',
  };

  if (loading) return (
    <Layout title="Log Detail">
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </Layout>
  );
  if (!log) return null;

  return (
    <Layout title={`Log #${id}`}>

      {/* Back */}
      <button
        onClick={() => navigate('/logs')}
        className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-5 transition"
      >
        ← Back to Logs
      </button>

      {/* Severity Banner */}
      <div className={`rounded-xl border-l-4 p-5 mb-5 ${severityColors[log.severity] ?? severityColors.LOW}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className={`text-lg font-bold ${severityText[log.severity]}`}>{log.severity} SEVERITY</p>
            <p className="text-white mt-1 text-sm font-medium">{log.message}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded font-mono">{log.level}</span>
            {log.occurrence_count > 1 && (
              <p className="text-blue-400 text-xs mt-1">Occurred ×{log.occurrence_count}</p>
            )}
          </div>
        </div>
      </div>

      {/* AI Solution Panel */}
      <div className="mb-5 bg-gray-900 border border-purple-500/30 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <span className="text-lg">🤖</span>
            <div>
              <p className="text-white font-semibold text-sm">AI Diagnosis & Solution</p>
              <p className="text-gray-500 text-xs">Powered by Claude AI — get instant root cause analysis</p>
            </div>
          </div>
          {!aiRequested && (
            <button
              onClick={fetchAiSolution}
              className="bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-2"
            >
              ✨ Analyze & Fix
            </button>
          )}
        </div>

        <div className="p-5">
          {!aiRequested && (
            <div className="text-center py-6">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-gray-400 text-sm">Click "Analyze & Fix" to get AI-powered diagnosis</p>
              <p className="text-gray-600 text-xs mt-1">
                Root cause analysis, immediate actions, and prevention steps
              </p>
            </div>
          )}

          {aiLoading && (
            <div className="flex items-center gap-3 py-4">
              <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin shrink-0" />
              <div>
                <p className="text-purple-400 text-sm font-medium">Analyzing log...</p>
                <p className="text-gray-600 text-xs">Claude AI is diagnosing the issue</p>
              </div>
            </div>
          )}

          {aiError && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
              <p className="text-red-400 text-sm">{aiError}</p>
              <button
                onClick={fetchAiSolution}
                className="text-xs text-red-300 hover:text-white mt-2 underline transition"
              >
                Try again
              </button>
            </div>
          )}

          {aiSolution && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <p className="text-green-400 text-xs font-medium">Analysis complete</p>
              </div>
              <div className="bg-gray-950 rounded-lg p-4 border border-gray-800">
                <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">
                  {aiSolution}
                </pre>
              </div>
              <button
                onClick={fetchAiSolution}
                className="mt-3 text-xs text-gray-500 hover:text-gray-300 transition flex items-center gap-1"
              >
                🔄 Regenerate analysis
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Log Details */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-white font-semibold text-sm mb-4">Log Details</p>
          <div className="space-y-0">
            {[
              ['Log ID',         `#${log.id}`],
              ['Level',          log.level],
              ['Severity',       log.severity],
              ['Classification', log.classification],
              ['Source',         log.source ?? 'N/A'],
              ['IP Address',     log.ip_address ?? 'N/A'],
              ['Duplicate',      log.is_duplicate ? 'Yes' : 'No'],
              ['Occurrences',    log.occurrence_count],
              ['Logged At',      new Date(log.created_at).toLocaleString()],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-2.5 border-b border-gray-800 last:border-0">
                <span className="text-gray-500 text-sm">{k}</span>
                <span className="text-white text-sm font-medium">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Server Info + Meta + Raw */}
        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-white font-semibold text-sm mb-4">Server Information</p>
            <div className="space-y-0">
              {[
                ['Server Name', log.server?.name ?? 'N/A'],
                ['IP Address',  log.server?.ip_address ?? 'N/A'],
                ['Location',    log.server?.location ?? 'N/A'],
                ['Environment', log.server?.environment ?? 'N/A'],
                ['Status',      log.server?.status ?? 'N/A'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-2.5 border-b border-gray-800 last:border-0">
                  <span className="text-gray-500 text-sm">{k}</span>
                  <span className="text-white text-sm font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {log.meta && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-white font-semibold text-sm mb-3">Extra Metadata</p>
              <pre className="text-green-400 text-xs bg-gray-950 rounded-lg p-3 overflow-auto font-mono">
                {JSON.stringify(log.meta, null, 2)}
              </pre>
            </div>
          )}

          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <p className="text-white font-semibold text-sm mb-3">Raw Message</p>
            <div className="bg-gray-950 rounded-lg p-3">
              <p className="text-gray-300 text-sm font-mono break-all">{log.message}</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}