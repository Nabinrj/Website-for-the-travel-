import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import EditorialImage from '../components/EditorialImage';
import { BLOG_POSTS } from '../data/siteData';

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <main className="bg-canvas min-h-[70vh] py-24 px-5 flex items-center justify-center text-center">
        <div className="space-y-4">
          <h1 className="font-display text-4xl text-ink">Dispatch not found</h1>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-canvas text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Journal</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-canvas min-h-screen py-14 sm:py-20 px-5 sm:px-8 lg:px-12">
      <article className="max-w-3xl mx-auto space-y-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase text-muted hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Journal</span>
        </Link>

        <div className="space-y-4">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-bronze">
            <span>{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.publishedLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl text-ink leading-[1.08]">
            {post.title}
          </h1>
        </div>

        <EditorialImage
          src={post.image}
          alt={post.imageAlt}
          label={post.title}
          className="aspect-[16/10] w-full rounded-2xl shadow-lg"
        />

        <div className="space-y-6 text-base sm:text-lg text-body-deep leading-[1.85]">
          {post.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </article>
    </main>
  );
}
