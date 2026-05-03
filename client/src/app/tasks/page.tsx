"use client";
import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/constants';
import {
  ClipboardList,
  Plus,
  Calendar,
  User,
  Tag,
  ChevronRight,
  MoreHorizontal,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function Tasks() {
  const auth = useContext(AuthContext);
  const router = useRouter();
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Todo');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (!auth?.isLoading && !auth?.user) router.push('/login');
  }, [auth, router]);

  const fetchData = async () => {
    if (!auth?.token) return;
    try {
      const [tRes, pRes, uRes] = await Promise.all([
        fetch(`${API_URL}/tasks`, { headers: { Authorization: `Bearer ${auth.token}` } }),
        fetch(`${API_URL}/projects`, { headers: { Authorization: `Bearer ${auth.token}` } }),
        fetch(`${API_URL}/users`, { headers: { Authorization: `Bearer ${auth.token}` } })
      ]);
      const [tData, pData, uData] = await Promise.all([tRes.json(), pRes.json(), uRes.json()]);
      if (Array.isArray(tData)) setTasks(tData);
      if (Array.isArray(pData)) setProjects(pData);
      if (Array.isArray(uData)) setUsers(uData);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [auth]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth?.token || !projectId) return alert('Project is required');
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`
        },
        body: JSON.stringify({
          title,
          description,
          status,
          project: projectId,
          assignee: assigneeId || null,
          dueDate: dueDate || null
        })
      });
      if (res.ok) {
        setShowModal(false);
        setTitle(''); setDescription(''); setStatus('Todo'); setProjectId(''); setAssigneeId(''); setDueDate('');
        fetchData();
      } else {
        alert("Failed to create task");
      }
    } catch (err) {
      console.error(err);
      alert('Error creating task');
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth?.token}` },
        body: JSON.stringify({ status: newStatus })
      });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (auth?.isLoading || !auth?.user) return null;

  const columns = [
    { id: 'Todo', title: 'To Do', icon: Clock, color: 'text-slate-400', bg: 'bg-slate-100/50' },
    { id: 'In Progress', title: 'In Progress', icon: AlertCircle, color: 'text-yellow-600', bg: 'bg-yellow-50/50' },
    { id: 'Done', title: 'Completed', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50/50' },
  ];

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Active Tasks</h1>
          <p className="text-slate-500 mt-1">Manage your personal and team tasks across projects</p>
        </div>
        {auth.user.role === 'Admin' && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
          >
            <Plus size={20} />
            Create Task
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {columns.map(col => (
          <div key={col.id} className="flex flex-col min-h-[700px]">
            <div className={`p-4 border-b-2 ${col.color.replace('text', 'border')} flex items-center justify-between mb-6`}>
              <div className="flex items-center gap-2">
                <col.icon size={18} className={col.color} />
                <h2 className="font-extrabold text-slate-700 tracking-wide uppercase text-sm">{col.title}</h2>
                <span className="bg-slate-200 text-slate-600 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {tasks.filter(t => t.status === col.id).length}
                </span>
              </div>
              <MoreHorizontal size={18} className="text-slate-300" />
            </div>

            <div className="space-y-4 flex-1">
              {tasks.filter(t => t.status === col.id).map(task => (
                <div key={task._id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-blue-200 transition-all group relative overflow-hidden">
                  {task.status === 'Done' && <div className="absolute top-0 right-0 w-12 h-12 bg-green-500/10 rotate-45 translate-x-6 -translate-y-6"></div>}

                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                      {task.project?.name}
                    </span>
                    {(auth?.user?.role === 'Admin' || task.assignee?._id === auth?.user?._id) && (
                      <select
                        className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 bg-white border border-slate-200 rounded-lg text-[10px] font-bold p-1 outline-none cursor-pointer"
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                      >
                        <option value="Todo">Move to Todo</option>
                        <option value="In Progress">Move to Progress</option>
                        <option value="Done">Mark Complete</option>
                      </select>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors mb-2">{task.title}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-6">{task.description}</p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                    <div className="flex -space-x-2">
                      <div className="w-7 h-7 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-bold text-slate-500" title={task.assignee?.name || 'Unassigned'}>
                        {task.assignee ? task.assignee.name.charAt(0).toUpperCase() : '?'}
                      </div>
                    </div>

                    <div className={`flex items-center gap-1 text-[10px] font-bold ${task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done' ? 'text-red-500' : 'text-slate-400'
                      }`}>
                      <Calendar size={12} />
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                    </div>
                  </div>
                </div>
              ))}

              {tasks.filter(t => t.status === col.id).length === 0 && (
                <div className={`h-24 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300 text-xs font-medium`}>
                  Drag & drop or add tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100 flex flex-col animate-in zoom-in-95 duration-200">
            <div className="mb-8">
              <h2 className="text-2xl font-black text-slate-900">New Task</h2>
              <p className="text-slate-500 text-sm mt-1">Assign work to yourself or team members.</p>
            </div>

            <form onSubmit={handleCreate} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 px-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="What needs to be done?"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 px-1">Project</label>
                <select
                  required
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer"
                  value={projectId}
                  onChange={e => setProjectId(e.target.value)}
                >
                  <option value="">Select Target Project...</option>
                  {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 px-1">Assignee</label>
                  <select
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none cursor-pointer"
                    value={assigneeId}
                    onChange={e => setAssigneeId(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {users.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 px-1">Due Date</label>
                  <input
                    type="date"
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-2xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-600/20 transition-all"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
