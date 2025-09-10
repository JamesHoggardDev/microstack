import { useEffect, useMemo, useState } from "react";
import { API_BASE, CACHE_BASE, authHeaders, json } from "./api";

type Post = { id: number; title: string; content: string; user_id?: number; created_at?: string };

export default function App() {
  const [email, setEmail] = useState("test@example.com");
  const [password, setPassword] = useState("secret12");
  const [name, setName] = useState("Test User");

  const [token, setToken] = useState<string>(() => localStorage.getItem("jwt") || "");
  const [posts, setPosts] = useState<Post[]>([]);
  const [cachedPosts, setCachedPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>("");

  useEffect(() => {
    if (token) localStorage.setItem("jwt", token);
    else localStorage.removeItem("jwt");
  }, [token]);

  async function register() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      if (!res.ok) throw new Error((await res.text()) || res.statusText);
      setMsg("Registered! Now click Login.");
    } catch (e: any) {
      setMsg(`Register failed: ${e.message}`);
    } finally { setBusy(false); }
  }

  async function login() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await json<{ token?: string; access_token?: string; message?: string }>(res);
      const t = data.token || data.access_token;
      if (!t) throw new Error(data.message || "No token in response");
      setToken(t);
      setMsg("Logged in!");
    } catch (e: any) {
      setMsg(`Login failed: ${e.message}`);
    } finally { setBusy(false); }
  }

  async function fetchLive() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/posts`, { headers: { ...authHeaders(token) } });
      if (!res.ok) throw new Error((await res.text()) || res.statusText);
      setPosts(await res.json());
    } catch (e: any) {
      setMsg(`Fetch live failed: ${e.message}`);
    } finally { setBusy(false); }
  }

  async function fetchCached() {
    setBusy(true); setMsg("");
    try {
      const res = await fetch(`${CACHE_BASE}/cache/posts`);
      if (!res.ok) throw new Error((await res.text()) || res.statusText);
      setCachedPosts(await res.json());
    } catch (e: any) {
      setMsg(`Fetch cached failed: ${e.message}`);
    } finally { setBusy(false); }
  }

  async function createPost() {
    if (!token) { setMsg("Please login first."); return; }
    setBusy(true); setMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders(token) },
        body: JSON.stringify({ title, content }),
      });
      if (!res.ok) throw new Error((await res.text()) || res.statusText);
      setTitle(""); setContent("");
      setMsg("Post created! Refresh live list; cached list will update after cache TTL or cache bust.");
    } catch (e: any) {
      setMsg(`Create failed: ${e.message}`);
    } finally { setBusy(false); }
  }

  const authed = useMemo(() => !!token, [token]);

  return (
    <div className="p-6 max-w-4xl mx-auto font-sans">
      <h1 className="text-2xl font-bold mb-4">Microstack Demo</h1>

      <section className="mb-6 grid gap-2">
        <h2 className="text-xl font-semibold">Auth</h2>
        <div className="grid sm:grid-cols-3 gap-2">
          <input className="border rounded p-2" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
          <input className="border rounded p-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input className="border rounded p-2" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-2 rounded bg-black text-white" onClick={register} disabled={busy}>Register</button>
          <button className="px-3 py-2 rounded bg-blue-600 text-white" onClick={login} disabled={busy}>Login</button>
          {authed && <button className="px-3 py-2 rounded bg-gray-200" onClick={()=>setToken("")} disabled={busy}>Logout</button>}
        </div>
        <p className="text-sm text-gray-600">API: {API_BASE} · Cache: {CACHE_BASE}</p>
        {msg && <p className="text-sm text-amber-700">{msg}</p>}
      </section>

      <section className="mb-6 grid gap-2">
        <h2 className="text-xl font-semibold">Create Post (requires login)</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          <input className="border rounded p-2" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <input className="border rounded p-2" placeholder="Content" value={content} onChange={e=>setContent(e.target.value)} />
        </div>
        <button className="px-3 py-2 rounded bg-green-600 text-white w-fit" onClick={createPost} disabled={busy}>Create</button>
      </section>

      <section className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Live Posts (Lumen API)</h2>
        <div className="flex gap-2 mb-2">
          <button className="px-3 py-2 rounded bg-gray-800 text-white" onClick={fetchLive} disabled={busy}>Refresh live</button>
        </div>
        <ul className="space-y-2">
          {posts.map(p => (
            <li key={p.id} className="border rounded p-3">
              <div className="font-medium">{p.title}</div>
              <div className="text-sm text-gray-600">{p.content}</div>
            </li>
          ))}
          {posts.length === 0 && <div className="text-sm text-gray-500">No posts yet.</div>}
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-2">Cached Posts (Node + Redis)</h2>
        <div className="flex gap-2 mb-2">
          <button className="px-3 py-2 rounded bg-gray-800 text-white" onClick={fetchCached} disabled={busy}>Refresh cached</button>
        </div>
        <ul className="space-y-2">
          {cachedPosts.map(p => (
            <li key={p.id} className="border rounded p-3">
              <div className="font-medium">{p.title}</div>
              <div className="text-sm text-gray-600">{p.content}</div>
            </li>
          ))}
          {cachedPosts.length === 0 && <div className="text-sm text-gray-500">No cached posts yet.</div>}
        </ul>
      </section>
    </div>
  );
}
