import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FaArrowRight, FaCheckCircle, FaCloudUploadAlt, FaExternalLinkAlt, FaFileVideo,
  FaGithub, FaGlobe, FaPlay, FaPlus, FaSpinner, FaTrash, FaVideo,
} from 'react-icons/fa';
import { deleteVideoAPI, getMyVideosAPI, uploadVideoAPI } from '../services/apiService';
import { showConfirmAlert, showErrorAlert, showToast } from '../utils/alerts';

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'];
const SUGGESTED_TOOLS = ['React', 'Node.js', 'MongoDB', 'Python', 'Figma', 'Flutter', 'AI / ML', 'Firebase'];
const fieldClass = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100';
const mediaBase = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '');
const videoUrl = (path) => path?.startsWith('http') ? path : `${mediaBase}${path || ''}`;

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readCurrentUser() {
  try { return JSON.parse(localStorage.getItem('currentUser') || '{}'); }
  catch { return {}; }
}

export default function UploadVideo() {
  const fileInput = useRef(null);
  const [user] = useState(readCurrentUser);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tools, setTools] = useState([]);
  const [otherTools, setOtherTools] = useState('');
  const [liveLink, setLiveLink] = useState('');
  const [githubLink, setGithubLink] = useState('');
  const [errors, setErrors] = useState({});
  const [uploadError, setUploadError] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [videos, setVideos] = useState([]);
  const [listError, setListError] = useState('');
  const [loadingVideos, setLoadingVideos] = useState(true);

  const previewUrl = useMemo(() => file ? URL.createObjectURL(file) : '', [file]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  useEffect(() => {
    let cancelled = false;
    getMyVideosAPI()
      .then((response) => { if (!cancelled) setVideos(response.data || []); })
      .catch((error) => { if (!cancelled) setListError(error?.response?.data?.error || 'Could not load your saved videos.'); })
      .finally(() => { if (!cancelled) setLoadingVideos(false); });
    return () => { cancelled = true; };
  }, []);

  const chooseFile = (selectedFile) => {
    setUploadError('');
    setErrors((current) => ({ ...current, video: '' }));
    if (!selectedFile) return;
    if (!ACCEPTED_VIDEO_TYPES.includes(selectedFile.type)) {
      setErrors((current) => ({ ...current, video: 'Choose an MP4, WebM, MOV, or OGG video.' }));
      return;
    }
    if (selectedFile.size > MAX_VIDEO_BYTES) {
      setErrors((current) => ({ ...current, video: 'This video is over 100 MB. Choose a smaller file.' }));
      return;
    }
    setFile(selectedFile);
  };

  const toggleTool = (tool) => setTools((selected) => selected.includes(tool) ? selected.filter((item) => item !== tool) : [...selected, tool]);

  const validate = () => {
    const next = {};
    if (!title.trim()) next.title = 'Add a title for your project.';
    if (title.trim().length > 100) next.title = 'Keep the title under 100 characters.';
    if (!description.trim()) next.description = 'Tell students what your project does.';
    if (description.trim().length > 2000) next.description = 'Keep the description under 2,000 characters.';
    if (!file) next.video = 'Choose a video before publishing.';
    if (!user?.college?.trim()) next.profile = 'Add your college to your student profile before sharing a video.';
    for (const [key, value] of [['liveLink', liveLink], ['githubLink', githubLink]]) {
      if (!value) continue;
      try {
        if (!['http:', 'https:'].includes(new URL(value).protocol)) next[key] = 'Use a link that starts with https://';
      } catch { next[key] = 'Enter a valid web address, including https://'; }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setUploadError('');
    if (!validate()) {
      document.querySelector('[data-upload-errors]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const body = new FormData();
    body.append('video', file);
    body.append('title', title.trim());
    body.append('description', description.trim());
    body.append('tools', JSON.stringify([...tools, ...otherTools.split(',').map((item) => item.trim()).filter(Boolean)].slice(0, 12)));
    body.append('link', liveLink.trim());
    body.append('githubLink', githubLink.trim());
    setUploading(true);
    setProgress(0);
    try {
      const response = await uploadVideoAPI(body, (eventProgress) => {
        if (eventProgress.total) setProgress(Math.round((eventProgress.loaded * 100) / eventProgress.total));
      });
      setVideos((current) => [response.data.video, ...current]);
      setListError('');
      setFile(null);
      setTitle('');
      setDescription('');
      setTools([]);
      setOtherTools('');
      setLiveLink('');
      setGithubLink('');
      setErrors({});
      setProgress(100);
      showToast('Your project video is live!');
      document.getElementById('your-videos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      setUploadError(error?.response?.data?.error || (error?.request ? 'The upload was interrupted. Check your connection and try again.' : 'Could not publish this video. Please try again.'));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (video) => {
    const confirmed = await showConfirmAlert({
      title: 'Remove this video?',
      text: 'It will be removed from your account and the saved video file will be deleted.',
      confirmButtonText: 'Delete video',
      cancelButtonText: 'Keep it',
      icon: 'warning',
    });
    if (!confirmed) return;
    try {
      await deleteVideoAPI(video._id);
      setVideos((current) => current.filter((item) => item._id !== video._id));
      showToast('Video deleted', 'info');
    } catch (error) {
      showErrorAlert('Could not delete video', error?.response?.data?.error || 'Please try again.');
    }
  };

  const displayTools = (video) => Array.isArray(video.tools) ? video.tools : [];

  return (
    <div className="min-h-[75vh] bg-slate-50/60 pb-16">
      <section className="relative overflow-hidden border-b border-sky-100 bg-linear-to-br from-sky-50 via-white to-indigo-50/70">
        <div className="pointer-events-none absolute -right-16 -top-20 h-80 w-80 rounded-full bg-sky-200/40 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <Link to="/studentcase" className="inline-flex items-center gap-2 text-xs font-bold text-sky-700 transition hover:text-sky-900"><FaArrowRight className="rotate-180" /> Back to student projects</Link>
          <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-sky-700"><FaVideo /> Student creator studio</span><h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Show them what you built.</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">Share a quick video walkthrough of your project. Let your campus see the idea, the craft, and the work behind it.</p></div>
            <Link to="/add-product" className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-sky-200 hover:text-sky-700 sm:self-auto">Want to swap or sell something? <FaArrowRight /></Link>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-6xl gap-7 px-4 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-8 lg:pt-10">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {uploadError && <div data-upload-errors role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800"><span className="mt-0.5">⚠</span><p>{uploadError}</p></div>}
          {errors.profile && <div data-upload-errors role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">{errors.profile} <Link to="/profile" className="font-bold underline">Update profile</Link></div>}

          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-7"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sm font-black text-sky-700">01</span><div><h2 className="text-sm font-black text-slate-900">Your project video</h2><p className="mt-0.5 text-[11px] text-slate-400">Pick a clear, short walkthrough</p></div></div>
            <div className="p-5 sm:p-7">
              {file ? <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
                <video key={previewUrl} src={previewUrl} controls playsInline className="max-h-[420px] w-full bg-slate-950" />
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3"><div className="flex min-w-0 items-center gap-3"><FaFileVideo className="shrink-0 text-lg text-sky-500" /><div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800">{file.name}</p><p className="text-[10px] text-slate-400">{formatBytes(file.size)}</p></div></div><button type="button" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ''; }} disabled={uploading} className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Replace video</button></div>
              </div> : <label onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files?.[0]); }} className={`group flex min-h-60 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition sm:min-h-72 ${dragging ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-slate-50/60 hover:border-sky-300 hover:bg-sky-50/50'} ${errors.video ? 'border-rose-300 bg-rose-50/40' : ''}`}>
                <input ref={fileInput} type="file" accept=".mp4,.webm,.mov,.m4v,.ogv,.ogg,video/mp4,video/webm,video/quicktime,video/ogg" className="sr-only" onChange={(event) => chooseFile(event.target.files?.[0])} />
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-sky-600 shadow-sm ring-1 ring-slate-100 transition group-hover:-translate-y-0.5 group-hover:shadow-md"><FaCloudUploadAlt /></span>
                <span className="mt-4 text-sm font-black text-slate-800">Drop your video here</span><span className="mt-1 text-xs text-slate-500">or <span className="font-bold text-sky-700">browse files</span></span><span className="mt-4 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">MP4, WebM, MOV, OGG · Up to 100 MB</span>
                {errors.video && <span className="mt-3 text-xs font-semibold text-rose-600">{errors.video}</span>}
              </label>}
              {errors.video && file && <p data-upload-errors className="mt-2 text-xs font-semibold text-rose-600">{errors.video}</p>}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-sm font-black text-indigo-600">02</span><div><h2 className="text-sm font-black text-slate-900">Give it some context</h2><p className="mt-0.5 text-[11px] text-slate-400">Help other students understand the work</p></div></div>
            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-700">Project title <span className="text-rose-500">*</span><input value={title} onChange={(event) => { setTitle(event.target.value); setErrors((current) => ({ ...current, title: '' })); }} maxLength={100} placeholder="e.g. Campus Cab Share" className={fieldClass} />{errors.title && <span className="mt-1 block text-[11px] font-semibold text-rose-600">{errors.title}</span>}</label>
              <label className="block text-xs font-bold text-slate-700">What does it do? <span className="text-rose-500">*</span><textarea value={description} onChange={(event) => { setDescription(event.target.value); setErrors((current) => ({ ...current, description: '' })); }} maxLength={2000} rows={4} placeholder="What problem does it solve? What are you proud of?" className={`${fieldClass} resize-y`} /><span className="mt-1 flex justify-between text-[10px] font-medium text-slate-400"><span>{errors.description && <span className="font-semibold text-rose-600">{errors.description}</span>}</span><span>{description.length}/2,000</span></span></label>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-sm font-black text-violet-600">03</span><div><h2 className="text-sm font-black text-slate-900">Tools and links</h2><p className="mt-0.5 text-[11px] text-slate-400">Optional details make your project easier to explore</p></div></div>
            <div><p className="mb-2 text-xs font-bold text-slate-700">Built with</p><div className="flex flex-wrap gap-2">{SUGGESTED_TOOLS.map((tool) => <button key={tool} type="button" onClick={() => toggleTool(tool)} aria-pressed={tools.includes(tool)} className={`rounded-full border px-3 py-2 text-[11px] font-bold transition ${tools.includes(tool) ? 'border-sky-300 bg-sky-50 text-sky-800' : 'border-slate-200 bg-white text-slate-500 hover:border-sky-200 hover:text-sky-700'}`}>{tools.includes(tool) && <FaCheckCircle className="mr-1 inline" />}{tool}</button>)}</div><label className="mt-4 block text-xs font-bold text-slate-700">Other tools <span className="font-medium text-slate-400">(separate with commas)</span><input value={otherTools} onChange={(event) => setOtherTools(event.target.value)} placeholder="Postman, Vercel, Arduino…" className={fieldClass} /></label></div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="block text-xs font-bold text-slate-700"><span className="inline-flex items-center gap-1.5"><FaGlobe className="text-sky-500" /> Live project</span><input type="url" value={liveLink} onChange={(event) => { setLiveLink(event.target.value); setErrors((current) => ({ ...current, liveLink: '' })); }} placeholder="https://your-project.com" className={fieldClass} />{errors.liveLink && <span className="mt-1 block text-[11px] font-semibold text-rose-600">{errors.liveLink}</span>}</label><label className="block text-xs font-bold text-slate-700"><span className="inline-flex items-center gap-1.5"><FaGithub className="text-slate-600" /> Source code</span><input type="url" value={githubLink} onChange={(event) => { setGithubLink(event.target.value); setErrors((current) => ({ ...current, githubLink: '' })); }} placeholder="https://github.com/you/project" className={fieldClass} />{errors.githubLink && <span className="mt-1 block text-[11px] font-semibold text-rose-600">{errors.githubLink}</span>}</label></div>
          </section>

          <section className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-4"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm"><FaCheckCircle /></div><div className="min-w-0"><p className="text-xs font-black text-slate-800">Posting as {user?.name || 'CollegeSwap student'}</p><p className="mt-1 truncate text-[11px] text-slate-500">{[user?.branch, user?.college].filter(Boolean).join(' · ') || 'Your campus details come from your student profile.'}</p></div><Link to="/profile" className="ml-auto shrink-0 text-[11px] font-bold text-sky-700 hover:underline">Edit profile</Link></section>

          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            {uploading && <div className="mb-4" role="status" aria-live="polite"><div className="mb-2 flex justify-between text-[11px] font-bold text-slate-600"><span>Uploading your video…</span><span>{progress}%</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-linear-to-r from-sky-500 to-blue-600 transition-[width] duration-200" style={{ width: `${progress}%` }} /></div></div>}
            <button type="submit" disabled={uploading} className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-linear-to-r from-sky-500 to-blue-600 px-5 py-4 text-sm font-black text-white shadow-lg shadow-sky-500/20 transition hover:-translate-y-0.5 hover:from-sky-600 hover:to-blue-700 disabled:cursor-wait disabled:opacity-70"><FaPlus />{uploading ? <><FaSpinner className="animate-spin" />Uploading project video…</> : 'Publish my project video'}{!uploading && <FaArrowRight />}</button>
            <p className="mt-3 text-center text-[10px] leading-relaxed text-slate-400">By publishing, you confirm you have permission to share this video and any links attached to it.</p>
          </div>
        </form>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-3xl bg-slate-900 p-5 text-white shadow-lg shadow-slate-900/10 sm:p-6"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-xl text-sky-300"><FaPlay /></div><h2 className="mt-4 text-base font-black">Make it easy to watch</h2><ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-300"><li className="flex gap-2"><FaCheckCircle className="mt-0.5 shrink-0 text-sky-300" />Show the project working in the first few seconds.</li><li className="flex gap-2"><FaCheckCircle className="mt-0.5 shrink-0 text-sky-300" />Keep your walkthrough focused and easy to follow.</li><li className="flex gap-2"><FaCheckCircle className="mt-0.5 shrink-0 text-sky-300" />Avoid showing private keys or personal information.</li></ul><div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-[10px] font-semibold text-slate-400"><span><FaFileVideo className="mr-1.5 inline text-sky-300" />Max 100 MB</span><span>MP4 · WebM · MOV · OGG</span></div></div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-xs font-black uppercase tracking-wider text-slate-800">Your campus identity</h2><div className="mt-4 flex items-center gap-3">{user?.avatar ? <img src={user.avatar} alt="" className="h-11 w-11 rounded-full object-cover" /> : <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-100 text-sm font-black text-sky-700">{user?.name?.slice(0, 1) || 'S'}</div>}<div className="min-w-0"><p className="truncate text-xs font-bold text-slate-800">{user?.name || 'Student account'}</p><p className="truncate text-[10px] text-slate-400">{user?.college || 'College not added yet'}</p></div></div><Link to="/profile" className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2.5 text-[11px] font-bold text-slate-600 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700">Check your profile <FaArrowRight /></Link></div>
        </aside>

      <section id="your-videos" className="scroll-mt-24 lg:col-span-2">
          <div className="mb-4 flex items-end justify-between gap-3"><div><span className="text-[10px] font-bold uppercase tracking-[.15em] text-sky-600">Your uploads</span><h2 className="mt-1 text-xl font-black text-slate-900">Project videos you&apos;ve shared</h2></div><span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-slate-500 ring-1 ring-slate-200">{videos.length} {videos.length === 1 ? 'video' : 'videos'}</span></div>
          {listError && <div role="alert" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{listError}</div>}
          {loadingVideos ? <div className="grid gap-4 sm:grid-cols-2"><div className="h-52 animate-pulse rounded-3xl bg-slate-200/70" /><div className="h-52 animate-pulse rounded-3xl bg-slate-200/70" /></div> : videos.length ? <div className="grid gap-5 sm:grid-cols-2">{videos.map((video) => <article key={video._id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"><video src={videoUrl(video.video)} controls preload="metadata" playsInline className="aspect-video w-full bg-slate-950" /><div className="p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-black text-slate-900">{video.title}</h3><p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{video.description}</p></div><button type="button" onClick={() => handleDelete(video)} aria-label={`Delete ${video.title}`} title="Delete video" className="rounded-xl border border-slate-200 p-2.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"><FaTrash /></button></div>{displayTools(video).length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{displayTools(video).map((tool) => <span key={tool} className="rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700">{tool}</span>)}</div>}<div className="mt-4 flex flex-wrap gap-2">{video.link && <a href={video.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 hover:border-sky-200 hover:text-sky-700"><FaGlobe /> Live project <FaExternalLinkAlt className="text-[8px]" /></a>}{video.githubLink && <a href={video.githubLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 hover:border-sky-200 hover:text-sky-700"><FaGithub /> Source code <FaExternalLinkAlt className="text-[8px]" /></a>}</div><p className="mt-3 text-[10px] font-medium text-slate-400">Published {video.createdAt ? new Date(video.createdAt).toLocaleDateString() : video.postedTime}</p></div></article>)}</div> : <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-lg text-sky-600"><FaVideo /></div><h3 className="mt-3 text-sm font-black text-slate-800">Your first walkthrough goes here</h3><p className="mt-1 text-xs text-slate-500">Choose a demo video above and let your campus see your project.</p></div>}
        </section>
      </main>
    </div>
  );
}
