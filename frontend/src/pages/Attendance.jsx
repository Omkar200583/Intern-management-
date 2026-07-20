import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { CalendarCheck, FileText, FileSpreadsheet, Save, UserCheck, UserX } from 'lucide-react';

export default function Attendance() {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [interns, setInterns] = useState([]);
    const [attendanceMap, setAttendanceMap] = useState({});
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchRoster = async () => {
            setLoading(true);
            try {
                // ✅ He "/roster" use karta, "/meeting" nahi
                const { data } = await api.get('/attendance/roster', { params: { date: selectedDate } });
                setInterns(data.data.interns);
                
                const map = {};
                data.data.interns.forEach((intern) => {
                    map[intern._id] = { isPresent: false, remark: '' };
                });

                if (data.data.attendance && data.data.attendance.records) {
                    data.data.attendance.records.forEach((rec) => {
                        if (map[rec.intern]) {
                            map[rec.intern] = { isPresent: rec.isPresent, remark: rec.remark };
                        }
                    });
                }
                setAttendanceMap(map);
            } catch (error) {
                toast.error('Failed to load roster');
            } finally {
                setLoading(false);
            }
        };
        fetchRoster();
    }, [selectedDate]);

    const togglePresent = (id) => {
        setAttendanceMap(prev => ({
            ...prev,
            [id]: { ...prev[id], isPresent: !prev[id].isPresent }
        }));
    };

    const markAllPresent = () => {
        const newMap = {};
        Object.keys(attendanceMap).forEach(id => {
            newMap[id] = { ...attendanceMap[id], isPresent: true };
        });
        setAttendanceMap(newMap);
        toast.success('All marked as Present');
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const records = Object.keys(attendanceMap).map(internId => ({
                intern: internId,
                isPresent: attendanceMap[internId].isPresent,
                remark: attendanceMap[internId].remark
            }));

            await api.post('/attendance', { date: selectedDate, records });
            toast.success('Attendance saved successfully!');
        } catch (error) {
            toast.error('Failed to save attendance');
        } finally {
            setSaving(false);
        }
    };

    const handleDownload = async (type) => {
        try {
            const response = await api.get(`/attendance/export/${type}`, {
                params: { date: selectedDate },
                responseType: 'blob'
            });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `attendance_${selectedDate}.${type === 'pdf' ? 'pdf' : 'xlsx'}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success(`Downloading ${type.toUpperCase()}...`);
        } catch (error) {
            toast.error(`Failed to export ${type.toUpperCase()}`);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                        <CalendarCheck className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white">Attendance Management</h1>
                        <p className="text-sm text-dark-400">Mark and export daily attendance</p>
                    </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <button onClick={() => handleDownload('pdf')} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-colors text-sm font-medium">
                        <FileText className="w-4 h-4" /> PDF
                    </button>
                    <button onClick={() => handleDownload('excel')} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-400 rounded-xl hover:bg-emerald-500/20 transition-colors text-sm font-medium">
                        <FileSpreadsheet className="w-4 h-4" /> Excel
                    </button>
                </div>
            </div>

            <div className="bg-dark-900/60 backdrop-blur-xl border border-dark-700/50 rounded-xl p-4 flex flex-col md:flex-row items-center gap-4">
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <label className="text-sm font-medium text-dark-300 whitespace-nowrap">Select Date:</label>
                    <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="bg-dark-800 border border-dark-700 text-white rounded-lg px-4 py-2 focus:ring-1 focus:ring-accent focus:border-accent outline-none w-full md:w-auto" />
                </div>
                <button onClick={markAllPresent} className="md:ml-auto px-4 py-2 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-colors text-sm font-medium">Mark All Present</button>
            </div>

            <div className="bg-dark-900/60 backdrop-blur-xl border border-dark-700/50 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="text-center py-20 text-dark-400">Loading interns...</div>
                ) : interns.length === 0 ? (
                    <div className="text-center py-20 text-dark-400">No active interns found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-dark-700/50">
                            <thead className="bg-dark-800/50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">Intern</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-dark-400 uppercase tracking-wider hidden md:table-cell">Team</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-dark-400 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-dark-400 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dark-700/30">
                                {interns.map((intern) => {
                                    const isPresent = attendanceMap[intern._id]?.isPresent;
                                    return (
                                        <tr key={intern._id} className="hover:bg-dark-800/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-9 w-9 rounded-full bg-dark-700 flex items-center justify-center text-sm font-bold text-accent mr-3">{intern.fullName?.charAt(0).toUpperCase()}</div>
                                                    <div>
                                                        <div className="text-sm font-medium text-white">{intern.fullName}</div>
                                                        <div className="text-xs text-dark-500">{intern.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-dark-400 hidden md:table-cell">{intern.team || 'N/A'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${isPresent ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>{isPresent ? 'Present' : 'Absent'}</span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => togglePresent(intern._id)} className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-2 transition-colors ${isPresent ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}>
                                                    {isPresent ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                                                    {isPresent ? 'Mark Absent' : 'Mark Present'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            <div className="flex justify-end">
                <button onClick={handleSave} disabled={saving || loading || interns.length === 0} className="flex items-center gap-2 px-6 py-2.5 bg-accent text-white rounded-xl hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium">
                    <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Attendance'}
                </button>
            </div>
        </div>
    );
}