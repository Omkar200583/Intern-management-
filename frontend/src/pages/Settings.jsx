<<<<<<< HEAD
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Database, RefreshCw, Trash2, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Settings() {
  const [dbUri, setDbUri] = useState('mongodb://localhost:27017/intern_management');
  const [saving, setSaving] = useState(false);

  const handleSeed = async () => {
    try {
      toast.loading('डिफॉल्ट टीम्स तयार होत आहेत...', { id: 'seed' });
      // फ्रंटएंडमधून सीड नाही, तर बॅकएंड स्क्रिप्ट चलवा
      toast.success('बॅकएंडमध्ये `npm run seed` चलवा', { id: 'seed' });
    } catch (err) {
      toast.error('एरर', { id: 'seed' });
    }
  };

  const handleTestConnection = async () => {
    try {
      toast.loading('कनेक्शन तपासत आहे...', { id: 'conn' });
      const res = await api.get('/health');
      if (res.status === 'ok') {
        toast.success('DB कनेक्शन योग्य आहे', { id: 'conn' });
      }
    } catch (err) {
      toast.error('कनेक्शन फेल', { id: 'conn' });
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-dark-400 mt-1">Application configuration</p>
      </div>

      {/* सिस्टम इन्फो */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Database className="w-4 h-4 text-accent" /> System Information
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            ['Framework', 'MERN Stack'],
            ['Frontend', 'React + Vite + Tailwind CSS'],
            ['Backend', 'Node.js + Express + MongoDB'],
            ['Charts', 'Recharts'],
            ['Animations', 'Framer Motion'],
            ['Forms', 'React Hook Form'],
            ['Export', 'ExcelJS + PDFKit'],
            ['Upload', 'Multer']
          ].map(([label, value]) => (
            <div key={label} className="bg-dark-900/50 rounded-xl p-3">
              <p className="text-[10px] text-dark-500 uppercase tracking-wider">{label}</p>
              <p className="text-sm text-dark-200 mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* डेटाबेस */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-400" /> Database
        </h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">MongoDB URI</label>
            <input value={dbUri} onChange={(e) => setDbUri(e.target.value)} className="input-dark" readOnly />
            <p className="text-[10px] text-dark-500 mt-1">Backend .env फाईलमध्ये बदला</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleTestConnection} className="btn-secondary text-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Test Connection
            </button>
            <button onClick={handleSeed} className="btn-secondary text-sm flex items-center gap-2">
              <Database className="w-4 h-4" /> Seed Default Teams
            </button>
          </div>
        </div>
      </motion.div>

      {/* API एंडपॉइंट्स */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">API Endpoints</h3>
        <div className="space-y-2">
          {[
            ['GET', '/api/teams', 'सर्व टीम्स मिळवा'],
            ['POST', '/api/teams', 'नवीन टीम तयार करा'],
            ['GET', '/api/interns', 'सर्व इंटर्न्स मिळवा'],
            ['POST', '/api/interns', 'नवीन इंटर्न तयार करा'],
            ['GET', '/api/projects', 'सर्व प्रोजेक्ट्स मिळवा'],
            ['POST', '/api/projects', 'नवीन प्रोजेक्ट तयार करा'],
            ['GET', '/api/updates', 'सर्व अपडेट्स मिळवा'],
            ['POST', '/api/updates', 'नवीन अपडेट तयार करा'],
            ['GET', '/api/reports/dashboard', 'डॅशबोर्ड स्टॅट्स'],
            ['GET', '/api/reports/export/excel', 'Excel एक्सपोर्ट'],
            ['GET', '/api/reports/export/pdf', 'PDF एक्सपोर्ट']
          ].map(([method, path, desc]) => (
            <div key={`${method}-${path}`} className="flex items-center gap-3 p-2 rounded-lg bg-dark-900/30">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                method === 'GET' ? 'bg-emerald-500/10 text-emerald-400' :
                method === 'POST' ? 'bg-blue-500/10 text-blue-400' :
                method === 'PUT' ? 'bg-amber-500/10 text-amber-400' :
                'bg-red-500/10 text-red-400'
              }`}>{method}</span>
              <code className="text-xs text-dark-300 flex-1">{path}</code>
              <span className="text-[10px] text-dark-500 hidden sm:inline">{desc}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* डेंजर झोन */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5 border-red-500/20">
        <h3 className="text-sm font-semibold text-red-400 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Danger Zone
        </h3>
        <p className="text-xs text-dark-400 mb-4">
          खालील क्रिया अपरिवर्तनीय आहेत. कृपया खबरदारीने वापरा.
        </p>
        <div className="flex items-center gap-3">
          <button disabled className="btn-danger text-sm flex items-center gap-2 opacity-50 cursor-not-allowed">
            <Trash2 className="w-4 h-4" /> Clear All Data
          </button>
          <button disabled className="btn-danger text-sm flex items-center gap-2 opacity-50 cursor-not-allowed">
            <Trash2 className="w-4 h-4" /> Reset Database
          </button>
        </div>
      </motion.div>
    </div>
  );
=======
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Database, RefreshCw, Trash2, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Settings() {
  const [dbUri, setDbUri] = useState('mongodb://localhost:27017/intern_management');
  const [saving, setSaving] = useState(false);

  const handleSeed = async () => {
    try {
      toast.loading('डिफॉल्ट टीम्स तयार होत आहेत...', { id: 'seed' });
      // फ्रंटएंडमधून सीड नाही, तर बॅकएंड स्क्रिप्ट चलवा
      toast.success('बॅकएंडमध्ये `npm run seed` चलवा', { id: 'seed' });
    } catch (err) {
      toast.error('एरर', { id: 'seed' });
    }
  };

  const handleTestConnection = async () => {
    try {
      toast.loading('कनेक्शन तपासत आहे...', { id: 'conn' });
      const res = await api.get('/health');
      if (res.status === 'ok') {
        toast.success('DB कनेक्शन योग्य आहे', { id: 'conn' });
      }
    } catch (err) {
      toast.error('कनेक्शन फेल', { id: 'conn' });
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-dark-400 mt-1">Application configuration</p>
      </div>

      {/* सिस्टम इन्फो */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Database className="w-4 h-4 text-accent" /> System Information
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            ['Framework', 'MERN Stack'],
            ['Frontend', 'React + Vite + Tailwind CSS'],
            ['Backend', 'Node.js + Express + MongoDB'],
            ['Charts', 'Recharts'],
            ['Animations', 'Framer Motion'],
            ['Forms', 'React Hook Form'],
            ['Export', 'ExcelJS + PDFKit'],
            ['Upload', 'Multer']
          ].map(([label, value]) => (
            <div key={label} className="bg-dark-900/50 rounded-xl p-3">
              <p className="text-[10px] text-dark-500 uppercase tracking-wider">{label}</p>
              <p className="text-sm text-dark-200 mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* डेटाबेस */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-400" /> Database
        </h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-dark-300 mb-1.5 block">MongoDB URI</label>
            <input value={dbUri} onChange={(e) => setDbUri(e.target.value)} className="input-dark" readOnly />
            <p className="text-[10px] text-dark-500 mt-1">Backend .env फाईलमध्ये बदला</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleTestConnection} className="btn-secondary text-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Test Connection
            </button>
            <button onClick={handleSeed} className="btn-secondary text-sm flex items-center gap-2">
              <Database className="w-4 h-4" /> Seed Default Teams
            </button>
          </div>
        </div>
      </motion.div>

      {/* API एंडपॉइंट्स */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">API Endpoints</h3>
        <div className="space-y-2">
          {[
            ['GET', '/api/teams', 'सर्व टीम्स मिळवा'],
            ['POST', '/api/teams', 'नवीन टीम तयार करा'],
            ['GET', '/api/interns', 'सर्व इंटर्न्स मिळवा'],
            ['POST', '/api/interns', 'नवीन इंटर्न तयार करा'],
            ['GET', '/api/projects', 'सर्व प्रोजेक्ट्स मिळवा'],
            ['POST', '/api/projects', 'नवीन प्रोजेक्ट तयार करा'],
            ['GET', '/api/updates', 'सर्व अपडेट्स मिळवा'],
            ['POST', '/api/updates', 'नवीन अपडेट तयार करा'],
            ['GET', '/api/reports/dashboard', 'डॅशबोर्ड स्टॅट्स'],
            ['GET', '/api/reports/export/excel', 'Excel एक्सपोर्ट'],
            ['GET', '/api/reports/export/pdf', 'PDF एक्सपोर्ट']
          ].map(([method, path, desc]) => (
            <div key={`${method}-${path}`} className="flex items-center gap-3 p-2 rounded-lg bg-dark-900/30">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                method === 'GET' ? 'bg-emerald-500/10 text-emerald-400' :
                method === 'POST' ? 'bg-blue-500/10 text-blue-400' :
                method === 'PUT' ? 'bg-amber-500/10 text-amber-400' :
                'bg-red-500/10 text-red-400'
              }`}>{method}</span>
              <code className="text-xs text-dark-300 flex-1">{path}</code>
              <span className="text-[10px] text-dark-500 hidden sm:inline">{desc}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* डेंजर झोन */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5 border-red-500/20">
        <h3 className="text-sm font-semibold text-red-400 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Danger Zone
        </h3>
        <p className="text-xs text-dark-400 mb-4">
          खालील क्रिया अपरिवर्तनीय आहेत. कृपया खबरदारीने वापरा.
        </p>
        <div className="flex items-center gap-3">
          <button disabled className="btn-danger text-sm flex items-center gap-2 opacity-50 cursor-not-allowed">
            <Trash2 className="w-4 h-4" /> Clear All Data
          </button>
          <button disabled className="btn-danger text-sm flex items-center gap-2 opacity-50 cursor-not-allowed">
            <Trash2 className="w-4 h-4" /> Reset Database
          </button>
        </div>
      </motion.div>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}