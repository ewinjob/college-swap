import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaArrowUpRightFromSquare, FaGithub, FaGlobe, FaPlus, FaPen, FaTrash, FaXmark, FaFolderOpen, FaRocket } from 'react-icons/fa6';
import { FaSearch } from 'react-icons/fa';
import { FaPlay, FaVideo } from 'react-icons/fa';
import { createProjectAPI, deleteProjectAPI, getMyProjectsAPI, getProjectsAPI, getShowcaseVideosAPI, updateProjectAPI } from '../services/apiService';
import { showConfirmAlert, showErrorAlert, showLoginRequiredAlert, showToast } from '../utils/alerts';

const CATEGORIES = ['Web app', 'Mobile app', 'AI / ML', 'Hardware', 'Design', 'Research', 'Other'];
const EMPTY_FORM = { title: '', description: '', category: 'Web app', technologies: '', coverImage: '', liveUrl: '', githubUrl: '', demoUrl: '' };
const inputClass = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100';
const mediaBase = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');
const videoUrl = (path) => path?.startsWith('http') ? path : `${mediaBase}${path || ''}`;

function ProjectForm({ project, onClose, onSaved }) {
  const [form, setForm] = useState(() => project ? { ...EMPTY_FORM, ...project, technologies: (project.technologies || []).join(', ') } : EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    const payload = { ...form, technologies: form.technologies.split(',').map((item) => item.trim()).filter(Boolean) };
    try {
      const response = project
        ? await updateProjectAPI(project._id, payload)
        : await createProjectAPI(payload);
      onSaved(response.data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not save your project. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="project-form-title" className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-sky-600">Student showcase</p><h2 id="project-form-title" className="mt-1 text-xl font-black text-slate-900">{project ? 'Edit your project' : 'Share what you built'}</h2></div>
          <button type="button" onClick={onClose} aria-label="Close form" className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><FaXmark /></button>
        </div>
        <form onSubmit={submit} className="space-y-5 p-5 sm:p-7">
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-bold text-slate-700 sm:col-span-2">Project name <span className="text-rose-500">*</span><input className={inputClass} name="title" value={form.title} onChange={update} maxLength={100} required placeholder="e.g. Campus event finder" /></label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700">Project type <span className="text-rose-500">*</span><select className={inputClass} name="category" value={form.category} onChange={update}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700">Technologies <span className="font-medium text-slate-400">(comma separated)</span><input className={inputClass} name="technologies" value={form.technologies} onChange={update} placeholder="React, Node.js, MongoDB" /></label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700 sm:col-span-2">What did you make? <span className="text-rose-500">*</span><textarea className={`${inputClass} min-h-28 resize-y`} name="description" value={form.description} onChange={update} maxLength={2000} required placeholder="What problem does it solve? What did you learn or contribute?" /><span className="block text-right font-medium text-slate-400">{form.description.length}/2,000</span></label>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5"><p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Let people explore it</p><div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-bold text-slate-700">Live website<input className={inputClass} type="url" name="liveUrl" value={form.liveUrl} onChange={update} placeholder="https://your-project.com" /></label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700">Source code<input className={inputClass} type="url" name="githubUrl" value={form.githubUrl} onChange={update} placeholder="https://github.com/you/project" /></label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700">Demo video<input className={inputClass} type="url" name="demoUrl" value={form.demoUrl} onChange={update} placeholder="YouTube or other demo link" /></label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700">Cover image URL <span className="font-medium text-slate-400">(optional)</span><input className={inputClass} type="url" name="coverImage" value={form.coverImage} onChange={update} placeholder="https://…" /></label>
          </div><p className="mt-3 text-[11px] leading-relaxed text-slate-400">Links open in a new tab. Only add links and images you have permission to share.</p></div>
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition hover:from-sky-600 hover:to-blue-700 disabled:cursor-wait disabled:opacity-60"><FaRocket />{saving ? 'Saving…' : project ? 'Save changes' : 'Publish project'}</button></div>
        </form>
      </section>
    </div>
  );
}

function ProjectCard({ project, editable, onEdit, onDelete }) {
  const owner = project.owner || {};
  const links = [project.liveUrl && { href: project.liveUrl, icon: FaGlobe, label: 'Live project' }, project.githubUrl && { href: project.githubUrl, icon: FaGithub, label: 'Source code' }, project.demoUrl && { href: project.demoUrl, icon: FaArrowUpRightFromSquare, label: 'Watch demo' }].filter(Boolean);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-xl hover:shadow-slate-900/5">
      <div className="relative aspect-[16/9] overflow-hidden bg-linear-to-br from-sky-100 via-blue-50 to-indigo-100">
        {project.coverImage ? <img src={project.coverImage} alt={`${project.title} project preview`} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" onError={(event) => { event.currentTarget.style.display = 'none'; }} /> : <div className="flex h-full items-center justify-center"><div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/70 bg-white/70 text-2xl font-black text-sky-600 shadow-sm">{project.title?.slice(0, 1).toUpperCase()}</div><div className="absolute -right-5 -top-9 h-36 w-36 rounded-full bg-sky-200/40 blur-2xl" /></div>}
        <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 shadow-sm backdrop-blur">{project.category}</span>
        {editable && <div className="absolute right-3 top-3 flex gap-1.5"><button type="button" onClick={() => onEdit(project)} aria-label={`Edit ${project.title}`} className="rounded-full border border-white/70 bg-white/90 p-2.5 text-slate-600 shadow-sm hover:text-sky-600"><FaPen /></button><button type="button" onClick={() => onDelete(project)} aria-label={`Delete ${project.title}`} className="rounded-full border border-white/70 bg-white/90 p-2.5 text-slate-600 shadow-sm hover:text-rose-600"><FaTrash /></button></div>}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3"><h2 className="line-clamp-2 text-lg font-black leading-snug text-slate-900">{project.title}</h2><span className="shrink-0 text-[11px] font-medium text-slate-400">{new Date(project.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span></div>
        <p className="mt-2 line-clamp-3 min-h-[4.25rem] text-sm leading-relaxed text-slate-500">{project.description}</p>
        {project.technologies?.length > 0 && <ul className="mt-4 flex flex-wrap gap-1.5">{project.technologies.slice(0, 5).map((tech) => <li key={tech} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{tech}</li>)}{project.technologies.length > 5 && <li className="px-1 py-1 text-[10px] font-semibold text-slate-400">+{project.technologies.length - 5}</li>}</ul>}
        <div className="mt-auto border-t border-slate-100 pt-4">
          <div className="mb-4 flex items-center gap-2.5">{owner.avatar ? <img src={owner.avatar} alt="" className="h-9 w-9 rounded-full border border-slate-100 object-cover" /> : <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-xs font-black text-sky-700">{owner.name?.slice(0, 1) || 'S'}</div>}<div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800">{owner.name || 'CollegeSwap student'}</p><p className="truncate text-[10px] text-slate-400">{[owner.branch, owner.college].filter(Boolean).join(' · ') || 'Student builder'}</p></div></div>
          {links.length > 0 ? <div className="flex flex-wrap gap-2">{links.map(({ href, icon: Icon, label }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"><Icon />{label}</a>)}</div> : <p className="text-[11px] font-medium text-slate-400">Project links coming soon</p>}
        </div>
      </div>
    </article>
  );
}

export default function StudentCase() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const [projects, setProjects] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [videos, setVideos] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('explore');
  const [modalProject, setModalProject] = useState(undefined);
  const token = sessionStorage.getItem('token') || localStorage.getItem('token');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getProjectsAPI({ search, category: category === 'all' ? '' : category, page });
      setProjects(result.data.projects || []);
      setTotal(result.data.total || 0);
      setPages(result.data.pages || 1);
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not load the student showcase. Check your connection and try again.');
    } finally { setLoading(false); }
  }, [search, category, page]);

  useEffect(() => { void Promise.resolve().then(loadProjects); }, [loadProjects]);
  useEffect(() => { getShowcaseVideosAPI().then((response) => setVideos(response.data || [])).catch(() => {}); }, []);
  useEffect(() => { if (view === 'mine' && token) getMyProjectsAPI().then((res) => setMyProjects(res.data || [])).catch(() => showErrorAlert('Projects unavailable', 'Could not load your projects. Please try again.')); }, [view, token]);

  const handlePublish = () => {
    if (!token) { showLoginRequiredAlert(navigate, '/studentcase', 'share a project with other students'); return; }
    setModalProject(null);
  };
  const handleSaved = (saved) => {
    setModalProject(undefined);
    showToast(modalProject ? 'Project updated' : 'Project published');
    if (view === 'mine') setMyProjects((current) => [saved, ...current.filter((item) => item._id !== saved._id)]);
    loadProjects();
  };
  const handleDelete = async (project) => {
    const confirmed = await showConfirmAlert({ title: 'Delete this project?', text: 'This will remove it from the student showcase.', confirmButtonText: 'Yes, delete it', cancelButtonText: 'Keep project', icon: 'warning' });
    if (!confirmed) return;
    try { await deleteProjectAPI(project._id); setMyProjects((current) => current.filter((item) => item._id !== project._id)); showToast('Project deleted', 'info'); loadProjects(); }
    catch (err) { showErrorAlert('Could not delete project', err?.response?.data?.error || 'Please try again.'); }
  };
  const setFilter = (key, value) => { const next = new URLSearchParams(searchParams); if (value && value !== 'all') next.set(key, value); else next.delete(key); setSearchParams(next, { replace: true }); setPage(1); };
  const visibleProjects = view === 'mine' ? myProjects : projects;

  return (
    <div className="min-h-[70vh] pb-16">
      <section className="relative overflow-hidden border-b border-sky-100 bg-linear-to-br from-sky-50 via-white to-blue-50/80">
        <div className="pointer-events-none absolute -right-16 -top-20 h-80 w-80 rounded-full bg-sky-200/35 blur-3xl" /><div className="pointer-events-none absolute bottom-0 left-1/3 h-44 w-72 rounded-full bg-indigo-100/50 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"><div className="max-w-3xl"><span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-sky-700 shadow-sm"><FaRocket /> Made on campus</span><h1 className="mt-5 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Good work deserves<br className="hidden sm:block" /> a <span className="bg-linear-to-r from-sky-500 to-indigo-600 bg-clip-text text-transparent">bigger audience.</span></h1><p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">Discover what students are building, share your own projects, and help the next great idea find its people.</p><div className="mt-7 flex flex-wrap items-center gap-3"><button type="button" onClick={handlePublish} className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-sky-500 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:from-sky-600 hover:to-blue-700"><FaPlus /> Share a project</button><Link to="/upload-video" className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-5 py-3 text-sm font-bold text-sky-700 transition hover:bg-sky-50"><FaVideo /> Upload a demo video</Link>{token && <button type="button" onClick={() => setView(view === 'mine' ? 'explore' : 'mine')} className={`rounded-full border px-5 py-3 text-sm font-bold transition ${view === 'mine' ? 'border-sky-200 bg-sky-50 text-sky-700' : 'border-slate-200 bg-white/80 text-slate-700 hover:border-sky-200 hover:text-sky-700'}`}>{view === 'mine' ? 'Explore projects' : 'My projects'}</button>}<span className="text-xs font-medium text-slate-400">{total} {total === 1 ? 'project' : 'projects'} from student builders</span></div></div></div>
      </section>
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="relative w-full sm:max-w-sm"><FaSearch className="absolute left-3.5 top-3.5 text-xs text-slate-400" /><input value={search} onChange={(event) => setFilter('search', event.target.value)} placeholder="Search projects or technologies…" aria-label="Search projects" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100" /></div>
          <div className="flex items-center justify-between gap-3"><div className="flex flex-wrap gap-1.5">{['all', ...CATEGORIES].map((item) => <button type="button" key={item} onClick={() => setFilter('category', item)} className={`rounded-full px-3 py-2 text-[11px] font-bold transition ${category === item ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-700'}`}>{item === 'all' ? 'All work' : item}</button>)}</div></div>
        </div>
        {view === 'mine' && <div className="mb-5 flex items-center gap-2 text-sm font-bold text-slate-800"><FaFolderOpen className="text-sky-500" /> Your published work <span className="text-xs font-medium text-slate-400">({myProjects.length})</span></div>}
        {error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error} <button type="button" onClick={loadProjects} className="ml-2 font-bold underline">Retry</button></div>}
        {loading && view === 'explore' ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="animate-pulse overflow-hidden rounded-3xl border border-slate-100 bg-white"><div className="aspect-[16/9] bg-slate-100" /><div className="space-y-3 p-5"><div className="h-5 w-3/4 rounded bg-slate-100" /><div className="h-3 rounded bg-slate-100" /><div className="h-3 w-2/3 rounded bg-slate-100" /></div></div>)}</div>
          : !error && visibleProjects.length ? <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">{visibleProjects.map((project) => <ProjectCard key={project._id} project={project} editable={view === 'mine'} onEdit={(item) => setModalProject(item)} onDelete={handleDelete} />)}</div>
            : !error && <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-xl text-sky-600"><FaFolderOpen /></div><h2 className="mt-4 text-lg font-black text-slate-900">{view === 'mine' ? 'Your showcase starts here' : 'No projects found yet'}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">{view === 'mine' ? 'Add your first project and let your campus see what you can do.' : 'Try another search, or be the first student to share a project.'}</p><button type="button" onClick={handlePublish} className="mt-5 inline-flex items-center gap-2 rounded-full bg-sky-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-700"><FaPlus /> Share the first project</button></div>}
        {view === 'explore' && pages > 1 && <nav aria-label="Project pages" className="mt-9 flex items-center justify-center gap-3"><button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 disabled:opacity-40">Previous</button><span className="text-xs font-semibold text-slate-500">Page {page} of {pages}</span><button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 disabled:opacity-40">Next</button></nav>}
        {view === 'explore' && videos.length > 0 && <section className="mt-12 border-t border-slate-200 pt-9"><div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-sky-600"><FaVideo /> Watch student demos</span><h2 className="mt-1 text-2xl font-black text-slate-900">See it in action</h2><p className="mt-1 text-sm text-slate-500">Short walkthroughs from makers around campus.</p></div><Link to="/upload-video" className="inline-flex items-center justify-center gap-2 rounded-full border border-sky-200 bg-white px-4 py-2.5 text-xs font-bold text-sky-700 transition hover:bg-sky-50"><FaPlus /> Share a video</Link></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{videos.slice(0, 6).map((video) => <article key={video._id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><div className="relative bg-slate-950"><video src={videoUrl(video.video)} controls preload="metadata" playsInline className="aspect-video w-full" /><span className="absolute left-3 top-3 pointer-events-none flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-sky-700 shadow"><FaPlay className="text-[10px]" /></span></div><div className="p-5"><h3 className="line-clamp-1 text-sm font-black text-slate-900">{video.title}</h3><p className="mt-1 line-clamp-2 min-h-10 text-xs leading-relaxed text-slate-500">{video.description}</p><div className="mt-4 border-t border-slate-100 pt-3"><p className="truncate text-xs font-bold text-slate-800">{video.name}</p><p className="mt-0.5 truncate text-[10px] text-slate-400">{[video.course, video.campus].filter(Boolean).join(' · ')}</p></div>{video.tools?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{video.tools.slice(0, 4).map((tool) => <span key={tool} className="rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-semibold text-sky-700">{tool}</span>)}</div>}{(video.link || video.githubLink) && <div className="mt-3 flex flex-wrap gap-2">{video.link && <a href={video.link} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-sky-700 hover:underline">Live project ↗</a>}{video.githubLink && <a href={video.githubLink} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-slate-600 hover:underline">Source code ↗</a>}</div>}</div></article>)}</div></section>}
        <div className="mt-10 rounded-3xl bg-slate-900 px-6 py-7 text-white sm:flex sm:items-center sm:justify-between sm:px-8"><div><p className="text-lg font-black">Your next opportunity could start here.</p><p className="mt-1 text-sm text-slate-300">Put your work where classmates, collaborators, and future teammates can find it.</p></div><button type="button" onClick={handlePublish} className="mt-4 inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-slate-900 transition hover:bg-sky-50 sm:mt-0"><FaPlus /> Add your project</button></div>
      </main>
      {modalProject !== undefined && <ProjectForm key={modalProject?._id || 'new'} project={modalProject || undefined} onClose={() => setModalProject(undefined)} onSaved={handleSaved} />}
    </div>
  );
}
