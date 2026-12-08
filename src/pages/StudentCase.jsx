import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FaArrowLeft,
  FaArrowRight,
  FaArrowUpRightFromSquare,
  FaGithub,
  FaGlobe,
  FaPen,
  FaPlay,
  FaPlus,
  FaTrash,
  FaVideo,
  FaXmark,
} from 'react-icons/fa6';
import { FaSearch } from 'react-icons/fa';
import {
  createProjectAPI,
  deleteProjectAPI,
  getMyProjectsAPI,
  getProjectsAPI,
  getShowcaseVideosAPI,
  updateProjectAPI,
} from '../services/apiService';
import { showConfirmAlert, showErrorAlert, showLoginRequiredAlert, showToast } from '../utils/alerts';

const CATEGORIES = ['Web app', 'Mobile app', 'AI / ML', 'Hardware', 'Design', 'Research', 'Other'];
const EMPTY_PROJECT = {
  title: '',
  description: '',
  category: 'Web app',
  technologies: '',
  coverImage: '',
  liveUrl: '',
  githubUrl: '',
  demoUrl: '',
};
const FIELD_CLASS = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-100';
const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');

function getMediaUrl(path) {
  if (!path) return '';
  return path.startsWith('http') ? path : `${BACKEND_URL}${path}`;
}

function getDateLabel(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(date);
}

function ProjectForm({ project, onClose, onSaved }) {
  const [form, setForm] = useState(() => project
    ? { ...EMPTY_PROJECT, ...project, technologies: (project.technologies || []).join(', ') }
    : EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose, saving]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const saveProject = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      technologies: form.technologies
        .split(',')
        .map((technology) => technology.trim())
        .filter(Boolean),
    };

    try {
      const response = project
        ? await updateProjectAPI(project._id, payload)
        : await createProjectAPI(payload);
      onSaved(response.data);
    } catch (requestError) {
      setError(requestError?.response?.data?.error || 'We could not save this project. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-form-title"
        className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-sky-700">Student work</p>
            <h2 id="project-form-title" className="mt-1 text-xl font-black text-slate-900">
              {project ? 'Edit your project' : 'Add a project to the showcase'}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close form" className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
            <FaXmark />
          </button>
        </div>

        <form onSubmit={saveProject} className="space-y-5 p-5 sm:p-7">
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-bold text-slate-700 sm:col-span-2">
              Project name <span className="text-rose-500">*</span>
              <input autoFocus className={FIELD_CLASS} name="title" value={form.title} onChange={updateField} maxLength={100} required placeholder="e.g. Campus event finder" />
            </label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700">
              Project type <span className="text-rose-500">*</span>
              <select className={FIELD_CLASS} name="category" value={form.category} onChange={updateField}>
                {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700">
              Built with <span className="font-medium text-slate-400">(comma separated)</span>
              <input className={FIELD_CLASS} name="technologies" value={form.technologies} onChange={updateField} placeholder="React, Node.js, MongoDB" />
            </label>
            <label className="space-y-1.5 text-xs font-bold text-slate-700 sm:col-span-2">
              What did you make? <span className="text-rose-500">*</span>
              <textarea className={`${FIELD_CLASS} min-h-28 resize-y`} name="description" value={form.description} onChange={updateField} maxLength={2000} required placeholder="What problem does it solve? What did you learn or contribute?" />
              <span className="block text-right font-medium text-slate-400">{form.description.length}/2,000</span>
            </label>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">Give people a way to explore</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Live project link
                <input className={FIELD_CLASS} type="url" name="liveUrl" value={form.liveUrl} onChange={updateField} placeholder="https://your-project.com" />
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Source code
                <input className={FIELD_CLASS} type="url" name="githubUrl" value={form.githubUrl} onChange={updateField} placeholder="https://github.com/you/project" />
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Demo video
                <input className={FIELD_CLASS} type="url" name="demoUrl" value={form.demoUrl} onChange={updateField} placeholder="https://…" />
              </label>
              <label className="space-y-1.5 text-xs font-bold text-slate-700">
                Cover image <span className="font-medium text-slate-400">(optional link)</span>
                <input className={FIELD_CLASS} type="url" name="coverImage" value={form.coverImage} onChange={updateField} placeholder="https://…" />
              </label>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={saving} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-sky-800 disabled:cursor-wait disabled:opacity-60">
              {saving ? 'Saving project…' : project ? 'Save changes' : 'Publish project'}
              {!saving && <FaArrowRight />}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function ProjectCard({ project, editable, onEdit, onDelete }) {
  const [imageFailed, setImageFailed] = useState(false);
  const owner = project.owner || {};
  const links = [
    project.liveUrl && { href: project.liveUrl, icon: FaGlobe, label: 'Live project' },
    project.githubUrl && { href: project.githubUrl, icon: FaGithub, label: 'Source code' },
    project.demoUrl && { href: project.demoUrl, icon: FaArrowUpRightFromSquare, label: 'Watch demo' },
  ].filter(Boolean);
  const dateLabel = getDateLabel(project.createdAt);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg hover:shadow-slate-900/5">
      <div className="relative aspect-[16/9] overflow-hidden bg-sky-50">
        {project.coverImage && !imageFailed ? (
          <img
            src={project.coverImage}
            alt={`${project.title} preview`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="relative flex h-full items-center justify-center overflow-hidden bg-linear-to-br from-sky-100 via-white to-indigo-100">
            <span className="absolute -right-10 -top-16 h-44 w-44 rounded-full bg-indigo-200/40" />
            <span className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-sky-200/50" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white bg-white/90 font-serif text-3xl font-bold text-sky-800 shadow-sm">
              {project.title?.trim().slice(0, 1).toUpperCase() || 'P'}
            </span>
          </div>
        )}
        <span className="absolute bottom-3 left-3 rounded-lg bg-slate-950/80 px-2.5 py-1.5 text-[10px] font-bold text-white backdrop-blur-sm">{project.category}</span>
        {editable && (
          <div className="absolute right-3 top-3 flex gap-1.5">
            <button type="button" onClick={() => onEdit(project)} aria-label={`Edit ${project.title}`} className="rounded-lg border border-white/70 bg-white/95 p-2.5 text-slate-700 shadow-sm transition hover:text-sky-700"><FaPen /></button>
            <button type="button" onClick={() => onDelete(project)} aria-label={`Delete ${project.title}`} className="rounded-lg border border-white/70 bg-white/95 p-2.5 text-slate-700 shadow-sm transition hover:text-rose-600"><FaTrash /></button>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-2 text-xl font-bold leading-snug text-slate-900">{project.title}</h2>
          {dateLabel && <time dateTime={project.createdAt} className="shrink-0 pt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{dateLabel}</time>}
        </div>
        <p className="mt-2 line-clamp-3 min-h-[4.25rem] text-sm leading-relaxed text-slate-600">{project.description}</p>

        {project.technologies?.length > 0 && (
          <ul aria-label="Technologies used" className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((technology) => (
              <li key={technology} className="rounded-md bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-700">{technology}</li>
            ))}
            {project.technologies.length > 4 && <li className="px-1 py-1.5 text-[10px] font-semibold text-slate-400">+{project.technologies.length - 4}</li>}
          </ul>
        )}

        <div className="mt-auto border-t border-slate-100 pt-4">
          <div className="mb-4 flex items-center gap-2.5">
            {owner.avatar
              ? <img src={owner.avatar} alt="" loading="lazy" className="h-9 w-9 rounded-full border border-slate-200 object-cover" />
              : <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-xs font-black text-sky-800">{owner.name?.slice(0, 1) || 'S'}</span>}
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-800">{owner.name || 'CollegeSwap student'}</p>
              <p className="truncate text-[10px] text-slate-500">{[owner.branch, owner.college].filter(Boolean).join(' · ') || 'Student builder'}</p>
            </div>
          </div>
          {links.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {links.map(({ href, icon: Icon, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800">
                  <Icon />{label}
                </a>
              ))}
            </div>
          ) : <p className="text-[11px] font-medium text-slate-400">No project links added</p>}
        </div>
      </div>
    </article>
  );
}

function VideoCard({ video }) {
  const tools = Array.isArray(video.tools) ? video.tools : [];

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="relative bg-slate-950">
        <video src={getMediaUrl(video.video)} controls preload="metadata" playsInline aria-label={`Video demo: ${video.title}`} className="aspect-video w-full" />
        <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-sky-800 shadow"><FaPlay className="text-[10px]" /></span>
      </div>
      <div className="p-5">
        <h3 className="line-clamp-1 text-lg font-bold text-slate-900">{video.title}</h3>
        <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-relaxed text-slate-600">{video.description}</p>
        {tools.length > 0 && <ul aria-label="Tools used" className="mt-3 flex flex-wrap gap-1.5">{tools.slice(0, 4).map((tool) => <li key={tool} className="rounded-md bg-sky-50 px-2.5 py-1.5 text-[10px] font-semibold text-sky-800">{tool}</li>)}</ul>}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800">{video.name}</p><p className="mt-0.5 truncate text-[10px] text-slate-500">{[video.course, video.campus].filter(Boolean).join(' · ')}</p></div>
          <div className="flex shrink-0 gap-2">
            {video.link && <a href={video.link} target="_blank" rel="noopener noreferrer" aria-label="Open live project" className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-sky-300 hover:text-sky-800"><FaGlobe /></a>}
            {video.githubLink && <a href={video.githubLink} target="_blank" rel="noopener noreferrer" aria-label="Open source code" className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-sky-300 hover:text-sky-800"><FaGithub /></a>}
          </div>
        </div>
      </div>
    </article>
  );
}

function EmptyProjects({ view, search, category, onShare, onClear }) {
  const isMine = view === 'mine';
  const hasFilters = Boolean(search) || category !== 'all';

  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl font-serif text-indigo-700">{isMine ? 'Y' : 'P'}</span>
      <h2 className="mt-4 text-xl font-bold text-slate-900">{isMine ? 'Your project shelf is empty' : search ? 'No projects match that search' : category !== 'all' ? `No ${category} projects yet` : 'The first project could be yours'}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        {isMine
          ? 'Add something you have built, designed, researched, or tested. You can update it whenever your work changes.'
          : hasFilters
            ? 'Try another name or technology, or clear the filters to see all student work.'
            : 'Students are just getting started here. Share a project and give the next person something to discover.'}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {(isMine || !search) && <button type="button" onClick={onShare} className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-sky-800"><FaPlus /> Share a project</button>}
        {hasFilters && <button type="button" onClick={onClear} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50">Clear search and filters</button>}
      </div>
    </section>
  );
}

function ProjectSearch({ value, onSearch }) {
  const [query, setQuery] = useState(value);

  useEffect(() => {
    if (query.trim() === value) return undefined;
    const timer = window.setTimeout(() => onSearch(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [onSearch, query, value]);

  return (
    <label className="relative block w-full md:max-w-sm">
      <FaSearch aria-hidden="true" className="absolute left-3.5 top-3.5 text-xs text-slate-400" />
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “robotics”, “React”, or a project name" aria-label="Search projects and technologies" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-100" />
    </label>
  );
}

export default function StudentCase() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'recent';
  const token = sessionStorage.getItem('token') || localStorage.getItem('token');

  const [projects, setProjects] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [videos, setVideos] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [view, setView] = useState('explore');
  const [modalProject, setModalProject] = useState(undefined);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingMine, setLoadingMine] = useState(false);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [projectError, setProjectError] = useState('');
  const [mineError, setMineError] = useState('');
  const [videoError, setVideoError] = useState('');

  const updateSearch = useCallback((value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set('search', value);
    else nextParams.delete('search');
    setSearchParams(nextParams, { replace: true });
    setPage(1);
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => {
        if (!active) return null;
        setLoadingProjects(true);
        setProjectError('');
        return getProjectsAPI({ search, category: category === 'all' ? '' : category, page, sort });
      })
      .then((response) => {
        if (!active || !response) return;
        setProjects(response.data.projects || []);
        setTotal(response.data.total || 0);
        setPages(response.data.pages || 1);
      })
      .catch((error) => {
        if (!active) return;
        setProjectError(error?.response?.data?.error || 'We could not load the showcase. Check your connection and try again.');
      })
      .finally(() => { if (active) setLoadingProjects(false); });

    return () => { active = false; };
  }, [search, category, page, sort, refreshKey]);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => {
        setLoadingVideos(true);
        return getShowcaseVideosAPI();
      })
      .then((response) => {
        if (!active) return;
        setVideoError('');
        setVideos(response.data || []);
      })
      .catch((error) => {
        if (active) setVideoError(error?.response?.data?.error || 'Student videos are temporarily unavailable.');
      })
      .finally(() => { if (active) setLoadingVideos(false); });

    return () => { active = false; };
  }, [refreshKey]);

  useEffect(() => {
    if (view !== 'mine' || !token) return undefined;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (!active) return null;
        setLoadingMine(true);
        setMineError('');
        return getMyProjectsAPI();
      })
      .then((response) => { if (active) setMyProjects(response.data || []); })
      .catch((error) => {
        if (active) setMineError(error?.response?.data?.error || 'We could not load your projects. Please try again.');
      })
      .finally(() => { if (active) setLoadingMine(false); });

    return () => { active = false; };
  }, [view, token, refreshKey]);

  const openProjectForm = () => {
    if (!token) {
      showLoginRequiredAlert(navigate, '/studentcase', 'share a project with other students');
      return;
    }
    setModalProject(null);
  };

  const updateFilter = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (!value || value === 'all' || (key === 'sort' && value === 'recent')) nextParams.delete(key);
    else nextParams.set(key, value);
    setSearchParams(nextParams, { replace: true });
    setPage(1);
  };

  const saveProject = (savedProject) => {
    const wasEditing = Boolean(modalProject?._id);
    setModalProject(undefined);
    setMyProjects((current) => wasEditing
      ? current.map((project) => project._id === savedProject._id ? savedProject : project)
      : [savedProject, ...current.filter((project) => project._id !== savedProject._id)]);
    setRefreshKey((current) => current + 1);
    showToast(wasEditing ? 'Project changes saved' : 'Your project is now on the showcase');
  };

  const removeProject = async (project) => {
    const confirmed = await showConfirmAlert({
      title: 'Remove this project?',
      text: 'It will no longer appear in your showcase or the public project list.',
      confirmButtonText: 'Remove project',
      cancelButtonText: 'Keep it',
      icon: 'warning',
    });
    if (!confirmed) return;

    try {
      await deleteProjectAPI(project._id);
      setMyProjects((current) => current.filter((item) => item._id !== project._id));
      setRefreshKey((current) => current + 1);
      showToast('Project removed', 'info');
    } catch (error) {
      showErrorAlert('Could not remove project', error?.response?.data?.error || 'Please try again.');
    }
  };

  const visibleProjects = view === 'mine' ? myProjects : projects;
  const isLoading = view === 'mine' ? loadingMine : loadingProjects;
  const visibleError = view === 'mine' ? mineError : projectError;

  return (
    <div className="min-h-[70vh] bg-slate-50 pb-16">
      <section className="relative overflow-hidden border-b border-slate-200 bg-linear-to-br from-sky-50 via-white to-indigo-50/70">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full bg-indigo-200/35 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-8 lg:py-20">
          <div className="relative max-w-3xl">
            <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-sky-800 transition hover:text-indigo-700"><FaArrowLeft /> CollegeSwap home</Link>
            <p className="mt-7 inline-flex items-center gap-2 rounded-md bg-indigo-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-indigo-800">A student project journal</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Made on campus.<br />
              <span className="brand-highlight">Ready for what&apos;s next.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              A place to share the things you&apos;ve built, the ideas you&apos;re testing, and the work you&apos;re proud of.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={openProjectForm} className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-sky-900/10 transition hover:-translate-y-0.5 hover:bg-sky-800">
                <FaPlus /> Share a project
              </button>
              <Link to="/upload-video" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50">
                <FaVideo className="text-indigo-700" /> Add a walkthrough
              </Link>
              {token && (
      <button type="button" onClick={() => { setLoadingMine(true); setView((current) => current === 'mine' ? 'explore' : 'mine'); }} className="rounded-xl px-3 py-3 text-sm font-bold text-sky-800 transition hover:bg-sky-100">
                  {view === 'mine' ? 'Back to all projects' : 'My projects'}
                </button>
              )}
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-7">
            <span aria-hidden="true" className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[24px] border-white/5" />
            <p className="relative text-[10px] font-bold uppercase tracking-[.18em] text-sky-200">The campus journal</p>
            <p className="relative mt-4 font-serif text-5xl font-bold leading-none">{total}</p>
            <p className="relative mt-2 text-sm text-slate-300">{total === 1 ? 'project shared' : 'projects shared'} by students</p>
            <div className="relative mt-6 border-t border-white/15 pt-5">
              <p className="text-xs leading-relaxed text-slate-300">From first prototypes to finished work, every project has a story worth sharing.</p>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-semibold text-slate-300"><span className="h-2 w-2 rounded-full bg-indigo-300" /> Built by students, for students</div>
            </div>
          </aside>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <section aria-labelledby="projects-heading">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.17em] text-indigo-700">The latest from campus</p>
              <h2 id="projects-heading" className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">{view === 'mine' ? 'Your projects' : 'Student projects'}</h2>
              <p className="mt-1 text-sm text-slate-600">{view === 'mine' ? 'Manage the work you have shared.' : 'Find an idea, a collaborator, or a little inspiration.'}</p>
            </div>
            {view === 'explore' && <span className="text-xs font-semibold text-slate-500">{total} {total === 1 ? 'project' : 'projects'}</span>}
          </div>

          {view === 'explore' && (
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <ProjectSearch key={search} value={search} onSearch={updateSearch} />
                <label className="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-600">
                  Sort by
                  <select value={sort} onChange={(event) => updateFilter('sort', event.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 outline-none focus:border-sky-500">
                    <option value="recent">Recently shared</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </label>
              </div>
              <div aria-label="Filter by project type" className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {['all', ...CATEGORIES].map((item) => (
                  <button type="button" key={item} aria-pressed={category === item} onClick={() => updateFilter('category', item)} className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-bold transition ${category === item ? 'bg-sky-800 text-white' : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-900'}`}>
                    {item === 'all' ? 'All projects' : item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {visibleError && (
            <div role="alert" className="mb-5 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between">
              <p>{visibleError}</p>
              <button type="button" onClick={() => setRefreshKey((current) => current + 1)} className="shrink-0 font-bold underline">Try again</button>
            </div>
          )}

          {isLoading ? (
            <div aria-label="Loading projects" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => <div key={index} className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"><div className="aspect-[16/9] bg-slate-100" /><div className="space-y-3 p-5"><div className="h-5 w-3/4 rounded bg-slate-100" /><div className="h-3 rounded bg-slate-100" /><div className="h-3 w-2/3 rounded bg-slate-100" /></div></div>)}
            </div>
          ) : !visibleError && visibleProjects.length > 0 ? (
            <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((project) => <ProjectCard key={project._id} project={project} editable={view === 'mine'} onEdit={setModalProject} onDelete={removeProject} />)}
            </div>
          ) : !visibleError ? (
            <EmptyProjects view={view} search={search} category={category} onShare={openProjectForm} onClear={() => { setSearchParams({}, { replace: true }); setPage(1); }} />
          ) : null}

          {view === 'explore' && pages > 1 && (
            <nav aria-label="Project pages" className="mt-8 flex items-center justify-center gap-3">
              <button type="button" disabled={page <= 1 || loadingProjects} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
              <span aria-live="polite" className="text-xs font-semibold text-slate-500">Page {page} of {pages}</span>
              <button type="button" disabled={page >= pages || loadingProjects} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Next</button>
            </nav>
          )}
        </section>

        {view === 'explore' && (
          <section aria-labelledby="video-showcase-heading" className="mt-14 border-t border-slate-200 pt-10">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.17em] text-indigo-700">Watch it come together</p>
                <h2 id="video-showcase-heading" className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">Project walkthroughs</h2>
                <p className="mt-1 text-sm text-slate-600">Short demos from the students behind the work.</p>
              </div>
              <Link to="/upload-video" className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50 sm:self-auto"><FaPlus className="text-indigo-700" /> Add your walkthrough</Link>
            </div>

            {videoError && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"><p>{videoError}</p><button type="button" onClick={() => setRefreshKey((current) => current + 1)} className="font-bold underline">Try again</button></div>}
            {loadingVideos ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="aspect-video animate-pulse rounded-2xl bg-slate-200/70" />)}</div>
            ) : videos.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{videos.slice(0, 6).map((video) => <VideoCard key={video._id} video={video} />)}</div>
            ) : !videoError ? (
              <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div><p className="font-bold text-slate-900">No walkthroughs yet</p><p className="mt-1 text-sm text-slate-600">A quick screen recording is a great way to show your project in action.</p></div>
                <Link to="/upload-video" className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-800"><FaVideo /> Share a video</Link>
              </div>
            ) : null}
          </section>
        )}

        <section className="mt-14 flex flex-col gap-4 rounded-2xl bg-slate-900 px-6 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div><p className="font-serif text-xl font-bold">Keep the good work moving.</p><p className="mt-1 text-sm text-slate-300">Share what you know. Someone else on campus might build on it.</p></div>
          <button type="button" onClick={openProjectForm} className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 transition hover:bg-indigo-100 sm:self-auto"><FaPlus /> Add a project</button>
        </section>
      </main>

      {modalProject !== undefined && <ProjectForm key={modalProject?._id || 'new'} project={modalProject || undefined} onClose={() => setModalProject(undefined)} onSaved={saveProject} />}
    </div>
  );
}
