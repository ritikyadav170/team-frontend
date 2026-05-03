"use client";
import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/constants';
import {
  LayoutDashboard,
  CheckCircle2,
  Clock,
  AlertCircle,
  BarChart3,
  Calendar,
  ArrowUpRight
} from 'lucide-react';

export default function Dashboard() {
  const auth = useContext(AuthContext);
  const router = useRouter();
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    if (!auth?.isLoading && !auth?.user) {
      router.push('/login');
    }
  }, [auth, router]);

  useEffect(() => {
    if (auth?.token) {
      fetch(`${API_URL}/tasks`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setTasks(data);
        })
        .catch(err => console.error(err));
    }
  }, [auth]);

  if (auth?.isLoading || !auth?.user) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  const myTasks = tasks.filter(t => t.assignee?._id === auth.user?._id);
  const displayTasks = auth.user?.role === 'Admin' ? tasks : myTasks;

  const todoTasks = displayTasks.filter(t => t.status === 'Todo');
  const inProgressTasks = displayTasks.filter(t => t.status === 'In Progress');
  const doneTasks = displayTasks.filter(t => t.status === 'Done');
  const overdueTasks = displayTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done');

  const stats = [
    { name: auth.user.role === 'Admin' ? 'Total Team Tasks' : 'My Tasks', value: displayTasks.length, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: 'In Progress', value: inProgressTasks.length, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { name: 'Completed', value: doneTasks.length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { name: 'Overdue', value: overdueTasks.length, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {auth.user.role === 'Admin' ? 'Team Dashboard' : 'My Workspace'}
          </h1>
          <p className="text-slate-500 mt-1">
            {auth.user.role === 'Admin' ? 'Manage your team projects and track overall progress' : 'Track your assigned tasks and project updates'}
          </p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-slate-400">Current Date</p>
          <p className="text-lg font-bold text-slate-700">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-300 relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} -mr-8 -mt-8 rounded-full opacity-50 group-hover:scale-110 transition-transform duration-500`}></div>
            <div className="relative z-10 flex flex-col items-start gap-4">
              <div className={`${stat.bg} ${stat.color} p-3 rounded-2xl`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-medium">{stat.name}</p>
                <p className="text-3xl font-black text-slate-900 mt-1">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-white">
            <h2 className="text-xl font-bold text-slate-800">
              {auth.user.role === 'Admin' ? 'Recent Assignments' : 'My Recent Tasks'}
            </h2>
            <button onClick={() => router.push('/tasks')} className="text-blue-600 font-medium text-sm flex items-center gap-1 hover:underline">
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="flex-1 overflow-x-auto p-2">
            {(auth.user.role === 'Admin' ? tasks : myTasks).length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400 gap-2">
                <BarChart3 size={48} strokeWidth={1} />
                <p>No activity found yet.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-slate-400 text-[11px] uppercase tracking-wider font-bold">
                    <th className="px-5 py-4">Task Name</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Project</th>
                    <th className="px-5 py-4">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {(auth.user.role === 'Admin' ? tasks : myTasks).slice(0, 6).map(task => (
                    <tr key={task._id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">{task.title}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${task.status === 'Done' ? 'bg-green-100 text-green-700' :
                          task.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                          <div className={`w-1 h-1 rounded-full ${task.status === 'Done' ? 'bg-green-500' :
                            task.status === 'In Progress' ? 'bg-yellow-500' :
                              'bg-slate-500'
                            }`}></div>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-slate-500 text-sm truncate max-w-[120px]">{task.project?.name || '---'}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-slate-400 text-sm">
                          <Calendar size={14} />
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
