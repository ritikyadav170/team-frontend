"use client";
import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/constants';
import { Folders, Plus, Search, User, Calendar, MoreVertical, ExternalLink } from 'lucide-react';

export default function Projects() {
  const auth = useContext(AuthContext);
  const router = useRouter();
  const [projects, setProjects] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!auth?.isLoading && !auth?.user) router.push('/login');
  }, [auth, router]);

  const fetchProjects = () => {
    if (!auth?.token) return;
    fetch(`${API_URL}/projects`, {
      headers: { Authorization: `Bearer ${auth.token}` }
    })
    .then(res => res.json())
    .then(data => {
      if(Array.isArray(data)) setProjects(data);
    })
    .catch(console.error);
  };

  useEffect(() => {
    fetchProjects();
  }, [auth]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      const res = await fetch(`${API_URL}/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${auth?.token}` }
      });
      if (res.ok) fetchProjects();
      else alert('Failed to delete');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth?.token) return;
    try {
      const res = await fetch(`${API_URL}/projects`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`
        },
        body: JSON.stringify({ name, description })
      });
      if(res.ok) {
        setShowModal(false);
        setName('');
        setDescription('');
        fetchProjects();
      } else {
        alert("Failed to create. You might not have Admin rights.");
      }
    } catch (err) {
      console.error(err);
      alert('Error creating project');
    }
  };

  if (auth?.isLoading || !auth?.user) return null;

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Projects</h1>
          <p className="text-slate-500 mt-1">Manage and track your team's initiatives</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
           <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search projects..." 
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
           </div>
           {auth.user.role === 'Admin' && (
             <button 
               onClick={() => setShowModal(true)} 
               className="bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20 flex items-center gap-2 whitespace-nowrap text-sm"
             >
               <Plus size={18} />
               New Project
             </button>
           )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProjects.map(p => (
          <div key={p._id} className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col p-2">
            <div className="bg-slate-50 rounded-2xl p-6 flex flex-col h-full">
              <div className="flex justify-between items-start mb-6">
                <div className="bg-white p-3 rounded-2xl shadow-sm text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                  <Folders size={24} />
                </div>
                {auth?.user?.role === 'Admin' && (
                  <button onClick={() => handleDelete(p._id)} className="text-red-400 hover:text-red-600 transition-colors">
                    <MoreVertical size={20} />
                  </button>
                )}
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-2 truncate group-hover:text-blue-600 transition-colors">{p.name}</h3>
              <p className="text-slate-500 text-sm mb-8 line-clamp-2 h-10 leading-relaxed">{p.description || "No description provided for this project."}</p>
              
              <div className="mt-auto pt-6 border-t border-slate-200/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                    {p.owner?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-[11px]">
                    <p className="text-slate-400 font-medium">Owner</p>
                    <p className="text-slate-700 font-bold">{p.owner?.name}</p>
                  </div>
                </div>
                <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all shadow-none hover:shadow-sm">
                   <ExternalLink size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredProjects.length === 0 && (
          <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 gap-4">
             <div className="bg-slate-100 p-6 rounded-full">
               <Folders size={48} strokeWidth={1} />
             </div>
             <p className="text-lg font-medium">No projects found matching your search.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100 animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-black text-slate-900 mb-2">Create Project</h2>
            <p className="text-slate-500 text-sm mb-8">Fill in the details to start a new initiative.</p>
            
            <form onSubmit={handleCreate} className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 px-1">Project Name</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Marketing Q3"
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" 
                  value={name} 
                  onChange={e=>setName(e.target.value)} 
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 px-1">Description</label>
                <textarea 
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" 
                  rows={4} 
                  placeholder="What is this project about?"
                  value={description} 
                  onChange={e=>setDescription(e.target.value)} 
                />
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
                  className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all"
                >
                  Start Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

