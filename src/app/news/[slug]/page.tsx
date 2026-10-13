import Link from "next/link";
import { notFound } from "next/navigation";
import { CommentForm } from "@/components/engagement-forms";
import { renderMarkdown } from "@/lib/markdown";
import { formatDate } from "@/lib/format";
import { listComments } from "@/server/modules/directory";
import { getNews } from "@/server/modules/industry";
import { currentUser } from "@/server/session";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: slug.replaceAll("-", " ") };
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getNews(slug);
  if (!article) notFound();
  const user = await currentUser();
  const comments = await listComments("news", article.id);
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/news" className="text-sm text-zinc-500">Back to news</Link>
      <p className="mt-6 text-xs tracking-widest text-amber-400 uppercase">{article.category}</p>
      <h1 className="mt-2 font-display text-4xl font-bold">{article.title}</h1>
      <p className="mt-3 text-sm text-zinc-500">{article.authorName} · {formatDate(article.publishedAt)} · {article.views + 1} views</p>
      {article.coverImage && <img src={article.coverImage} alt="" className="mt-6 h-72 w-full rounded-2xl object-cover" />}
      <div className="prose-hub mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content) }} />
      <section className="mt-12 space-y-4">
        <h2 className="font-display text-2xl">Reactions</h2>
        {comments.map((comment) => (
          <div key={comment.id} className="rounded-xl border border-white/10 p-4 text-sm">
            <p className="font-medium">{comment.name}</p>
            <p className="mt-1 text-zinc-300">{comment.body}</p>
          </div>
        ))}
        {user ? <CommentForm targetType="news" targetId={article.id} /> : <Link href="/login" className="text-sm text-amber-400">Sign in to react</Link>}
      </section>
    </article>
  );
}
