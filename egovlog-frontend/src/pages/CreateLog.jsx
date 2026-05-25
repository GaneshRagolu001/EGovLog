// src/pages/CreateLog.jsx

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import api from '../api/axios';

const LEVELS = ['DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL'];

const LEVEL_COLORS = {
  DEBUG:    'border-gray-600 text-gray-400',
  INFO:     'border-blue-500 text-blue-400',
  WARNING:  'border-yellow-500 text-yellow-400',
  ERROR:    'border-orange-500 text-orange-400',
  CRITICAL: 'border-red-500 text-red-400',
};

export default function CreateLog() {
  const navigate = useNavigate();
  const [servers, setServers]   = useState([]);
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(null);
  const [error, setError]       = useState('');
  const [form, setForm] = useState({
    server_id:  '',
    level:      'INFO',
    message:    '',
    source:     '',
    ip_address: '',
  });

  useEffect(() => {
    api.get('/servers').then(res => setServers(res.data)).catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(null);
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.ip_address) delete payload.ip_address;
      if (!payload.source)     delete payload.source;

      const res = await api.post('/logs/manual', payload);
      setSuccess(res.data);
      setForm({ server_id: form.server_id, level: 'INFO', message: '', source: '', ip_address: '' });
    } catch (err) {
      setError(err.response?.data?.message ?? 'Failed to submit log.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Submit Log">
      <div className="max-w-2xl mx-auto">

        {/* Back */}
        <button
          onClick={() => navigate('/logs')}
          className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-5 transition"
        >
          ← Back to Logs
        </button>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="mb-6">
            <h2 className="text-white font-semibold text-lg">Submit Log Entry</h2>
            <p className="text-gray-500 text-sm mt-1">
              Manually report an issue or event on a registered government server.
            </p>
          </div>

          {/* Success */}
          {success && (
            <div className="mb-5 p-4 rounded-lg bg-green-500/10 border border-green-500/30">
              <p className="text-green-400 font-medium text-sm">✓ Log submitted successfully!</p>
              <div className="mt-2 grid grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-gray-500">Log ID</p>
                  <p className="text-white font-mono">#{success.log_id}</p>
                </div>
                <div>
                  <p className="text-gray-500">Classification</p>
                  <p className="text-white">{success.classification}</p>
                </div>
                <div>
                  <p className="text-gray-500">Severity</p>
                  <p className={`font-semibold ${
                    success.severity === 'CRITICAL' ? 'text-red-400' :
                    success.severity === 'HIGH'     ? 'text-orange-400' :
                    success.severity === 'MEDIUM'   ? 'text-yellow-400' : 'text-green-400'
                  }`}>{success.severity}</p>
                </div>
              </div>
              {(success.severity === 'CRITICAL' || success.severity === 'HIGH') && (
                <p className="text-yellow-400 text-xs mt-2">
                  🔔 Alert notifications have been sent to all admins.
                </p>
              )}
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => navigate(`/logs/${success.log_id}`)}
                  className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg transition"
                >
                  View Log →
                </button>
                <button
                  onClick={() => setSuccess(null)}
                  className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition"
                >
                  Submit Another
                </button>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Server */}
            <div>
              <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-2">
                Server *
              </label>
              <select
                required
                value={form.server_id}
                onChange={e => setForm(f => ({ ...f, server_id: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition"
              >
                <option value="">Select a server...</option>
                {servers.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.ip_address} ({s.environment})
                  </option>
                ))}
              </select>
            </div>

            {/* Level selector */}
            <div>
              <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-2">
                Log Level *
              </label>
              <div className="flex gap-2 flex-wrap">
                {LEVELS.map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, level }))}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${
                      form.level === level
                        ? `${LEVEL_COLORS[level]} bg-gray-800`
                        : 'border-gray-700 text-gray-600 hover:border-gray-600 hover:text-gray-400'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <p className="text-gray-600 text-xs mt-1.5">
                {form.level === 'CRITICAL' && '🚨 Will immediately alert all admins via email'}
                {form.level === 'ERROR'    && '⚠️ Will trigger HIGH severity alert'}
                {form.level === 'WARNING'  && '⚡ Will be classified as MEDIUM severity'}
                {form.level === 'INFO'     && 'ℹ️ Informational — LOW severity'}
                {form.level === 'DEBUG'    && '🔍 Debug entry — LOW severity, for diagnostics'}
              </p>
            </div>

            {/* Message */}
            <div>
              <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-2">
                Log Message *
              </label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                placeholder="Describe the issue or event in detail. e.g: Database connection refused on port 5432 — 3 retries exhausted"
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition resize-none"
              />
              <p className="text-gray-600 text-xs mt-1">{form.message.length}/2000 characters</p>
            </div>

            {/* Source + IP row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-2">
                  Source Module
                </label>
                <input
                  type="text"
                  value={form.source}
                  onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                  placeholder="e.g. payment-module"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-2">
                  IP Address
                </label>
                <input
                  type="text"
                  value={form.ip_address}
                  onChange={e => setForm(f => ({ ...f, ip_address: e.target.value }))}
                  placeholder="e.g. 192.168.1.5"
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                />
              </div>
            </div>

            {/* Preview Card */}
            {form.message && form.server_id && (
              <div className="p-4 rounded-lg bg-gray-800/50 border border-gray-700">
                <p className="text-gray-500 text-xs font-medium mb-2">Preview</p>
                <div className="flex items-start gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded font-mono font-bold border ${LEVEL_COLORS[form.level]}`}>
                    {form.level}
                  </span>
                  <div>
                    <p className="text-white text-sm">{form.message}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      {servers.find(s => s.id == form.server_id)?.name ?? ''}
                      {form.source && ` · ${form.source}`}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg py-3 text-sm transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                '🚀 Submit Log'
              )}
            </button>
          </form>
        </div>

        {/* Info box */}
        <div className="mt-4 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
          <p className="text-blue-400 text-xs font-medium mb-1">How classification works</p>
          <p className="text-gray-500 text-xs leading-relaxed">
            The system automatically classifies your log message using keyword detection — Security, Database,
            Network, Performance, Infrastructure, API, Authentication, or Informational.
            Severity is predicted from your chosen level. CRITICAL and ERROR logs trigger immediate email alerts.
          </p>
        </div>
      </div>
    </Layout>
  );
}