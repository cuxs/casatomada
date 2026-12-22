"use client";

import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useRouter } from "next/navigation";
import { useEffect, useReducer, useRef, useState } from "react";
import SectionHeader from "@/app/sections/section-header";

interface RidePost {
  id: string;
  authorName: string;
  content: string;
  phone: string | null;
  createdAt: string;
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function PostCard({
  post,
  phoneRevealed,
  onRevealPhone,
}: {
  post: RidePost;
  phoneRevealed: boolean;
  onRevealPhone: () => void;
}) {
  return (
    <div className="bg-white/[0.05] border border-white/10 rounded-xl px-4 pt-4 pb-3 mb-4">
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <span className="font-epilogue font-semibold text-white/90 text-sm">
          {post.authorName}
        </span>
        <span className="text-white/35 text-xs shrink-0">
          {formatDate(post.createdAt)}
        </span>
      </div>
      <p className="text-white/75 text-sm whitespace-pre-wrap leading-relaxed">
        {post.content}
      </p>
      {post.phone && (
        <div className="mt-3">
          {phoneRevealed ? (
            <a
              href={`tel:${post.phone}`}
              className="text-white/70 text-sm font-epilogue font-medium hover:text-white transition-colors"
            >
              📞 {post.phone}
            </a>
          ) : (
            <button
              type="button"
              onClick={onRevealPhone}
              className="text-white/40 text-xs hover:text-white/65 transition-colors"
            >
              Ver número
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface NewPostState {
  author: string;
  content: string;
  phone: string;
  token: string;
  submitting: boolean;
  error: string | null;
}

type NewPostAction =
  | { type: "setAuthor"; value: string }
  | { type: "setContent"; value: string }
  | { type: "setPhone"; value: string }
  | { type: "setToken"; value: string }
  | { type: "submitStart" }
  | { type: "submitSuccess" }
  | { type: "submitFailure"; error: string; clearToken?: boolean };

const initialNewPostState: NewPostState = {
  author: "",
  content: "",
  phone: "",
  token: "",
  submitting: false,
  error: null,
};

function newPostReducer(
  state: NewPostState,
  action: NewPostAction,
): NewPostState {
  switch (action.type) {
    case "setAuthor":
      return { ...state, author: action.value };
    case "setContent":
      return { ...state, content: action.value };
    case "setPhone":
      return { ...state, phone: action.value };
    case "setToken":
      return { ...state, token: action.value };
    case "submitStart":
      return { ...state, submitting: true, error: null };
    case "submitSuccess":
      return initialNewPostState;
    case "submitFailure":
      return {
        ...state,
        submitting: false,
        error: action.error,
        token: action.clearToken ? "" : state.token,
      };
  }
}

export default function ComoLlegarPage() {
  const router = useRouter();

  const [posts, setPosts] = useState<RidePost[] | null>(null);
  const [boardLoading, setBoardLoading] = useState(true);
  const [boardError, setBoardError] = useState<string | null>(null);
  const [revealedPhones, setRevealedPhones] = useState<Set<string>>(new Set());

  const [newPost, dispatchNewPost] = useReducer(
    newPostReducer,
    initialNewPostState,
  );
  const newTurnstileRef = useRef<TurnstileInstance | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    let requestId = 0;

    async function loadPosts() {
      const thisRequest = ++requestId;
      try {
        const res = await fetch("/api/ride-posts");
        const data = await res.json();
        if (cancelled || thisRequest !== requestId) return;
        if (!res.ok) {
          setBoardError(data.error ?? "Error al cargar");
          return;
        }
        setPosts(data as RidePost[]);
        setBoardError(null);
      } catch {
        if (!cancelled && thisRequest === requestId) {
          setBoardError("No se pudo conectar con el servidor");
        }
      } finally {
        if (!cancelled && thisRequest === requestId) setBoardLoading(false);
      }
    }

    loadPosts();
    const interval = setInterval(loadPosts, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  async function handleNewPost(e: React.FormEvent) {
    e.preventDefault();
    dispatchNewPost({ type: "submitStart" });

    try {
      const res = await fetch("/api/ride-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: newPost.author,
          content: newPost.content,
          phone: newPost.phone || undefined,
          turnstileToken: newPost.token,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        dispatchNewPost({
          type: "submitFailure",
          error: data.error ?? "Ocurrió un error",
          clearToken: true,
        });
        newTurnstileRef.current?.reset();
        return;
      }

      dispatchNewPost({ type: "submitSuccess" });
      newTurnstileRef.current?.reset();
      setPosts((prev) => [data as RidePost, ...(prev ?? [])]);
    } catch {
      dispatchNewPost({
        type: "submitFailure",
        error: "No se pudo conectar con el servidor",
      });
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <SectionHeader onBack={() => router.push("/")} />

      <main className="max-w-[640px] mx-auto px-5 pt-2 pb-20">
        {/* VENUE INFO */}
        <section className="mb-14">
          <h1 className="font-epilogue font-extrabold text-[clamp(32px,9vw,60px)] tracking-[-0.05em] text-white leading-none mb-6">
            Cómo llegar
          </h1>
          <p className="font-epilogue font-medium text-lg tracking-[-0.02em] text-white/80 leading-[1.4] bg-white/[0.06] border border-white/10 rounded-xl px-5 py-4">
            La dirección de esta casatomada se comparte una vez que se haya
            enviado el comprobante, y el mismo día del evento :)
          </p>
        </section>

        {/* CARPOOL BOARD */}
        <section>
          <h2 className="font-epilogue font-bold text-2xl tracking-[-0.04em] text-white mb-1">
            Viajes compartidos
          </h2>
          <p className="font-epilogue text-white/45 text-sm mb-6 tracking-[-0.02em]">
            Entra al{" "}
            <a
              className="text-white/80 hover:text-white underline"
              href="https://chat.whatsapp.com/B8yuh8Y99YhB5m3XjOXVtE?mode=gi_t"
              target="_blank"
              rel="noopener noreferrer"
            >
              grupo
            </a>{" "}
            o publicá si tenés lugar en tu auto o si buscás con quien ir 🚗
          </p>

          {/* New post form */}
          <form
            onSubmit={handleNewPost}
            className="bg-white/[0.06] border border-white/10 rounded-xl p-4 mb-8 space-y-3"
          >
            <input
              type="text"
              placeholder="Tu nombre"
              value={newPost.author}
              onChange={(e) =>
                dispatchNewPost({ type: "setAuthor", value: e.target.value })
              }
              className="w-full bg-white/[0.08] border border-white/15 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 font-epilogue text-sm"
            />
            <textarea
              placeholder='Ej: "Salgo de San Jose a las 21:00, tengo 2 lugares"'
              value={newPost.content}
              onChange={(e) =>
                dispatchNewPost({ type: "setContent", value: e.target.value })
              }
              rows={3}
              className="w-full bg-white/[0.08] border border-white/15 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 font-epilogue text-sm resize-none"
            />
            <input
              type="text"
              placeholder="Tu número (opcional)"
              value={newPost.phone}
              onChange={(e) =>
                dispatchNewPost({ type: "setPhone", value: e.target.value })
              }
              autoComplete="off"
              className="w-full bg-white/[0.08] border border-white/15 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-white/30 font-epilogue text-sm"
            />
            {SITE_KEY && (
              <Turnstile
                ref={newTurnstileRef}
                siteKey={SITE_KEY}
                onSuccess={(token) =>
                  dispatchNewPost({ type: "setToken", value: token })
                }
                onExpire={() =>
                  dispatchNewPost({ type: "setToken", value: "" })
                }
                options={{ size: "flexible", theme: "dark" }}
              />
            )}
            {newPost.error && (
              <p className="text-red-400 text-xs">{newPost.error}</p>
            )}
            <button
              type="submit"
              disabled={
                newPost.submitting ||
                !newPost.author.trim() ||
                !newPost.content.trim() ||
                (!!SITE_KEY && !newPost.token)
              }
              className="w-full font-epilogue font-medium text-sm text-white/80 bg-white/[0.14] border border-white/25 rounded-full py-2.5 hover:bg-white/[0.22] disabled:opacity-40 transition-colors"
            >
              {newPost.submitting ? "Publicando..." : "Publicar oferta"}
            </button>
          </form>

          {/* Posts list */}
          {boardLoading && (
            <div className="flex justify-center py-12">
              <span className="w-7 h-7 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
            </div>
          )}

          {boardError && !boardLoading && (
            <p className="text-red-400 text-sm text-center py-8">
              {boardError}
            </p>
          )}

          {!boardLoading && posts?.length === 0 && (
            <p className="text-white/35 text-sm text-center py-8">
              Todavía no hay publicaciones. Te toca romper el hielo :)
            </p>
          )}

          {posts?.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              phoneRevealed={revealedPhones.has(post.id)}
              onRevealPhone={() =>
                setRevealedPhones((prev) => {
                  const next = new Set(prev);
                  next.add(post.id);
                  return next;
                })
              }
            />
          ))}
        </section>
      </main>
    </div>
  );
}
