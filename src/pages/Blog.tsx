import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import EditorialImage from '../components/EditorialImage';
import { BLOG_POSTS } from '../data/siteData';

export default function Blog() {
  return (
    <main className="bg-canvas min-h-screen py-16 sm:py-24 px-5 sm:px-8 lg:px-12">
      <div className="max-w-[1440px] mx-auto space-y-14">
        <div className="border-b border-divider-subtle pb-8">
          <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-muted mb-3">
            Field Notes &amp; Perspectives
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-ink">
            The Kathmandu Journal
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-divider-subtle bg-white/40 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <Link to={`/blog/${post.slug}`} className="block">
                  <EditorialImage
                    src={post.image}
                    alt={post.imageAlt}
                    label={post.title}
                    className="aspect-[4/3] w-full"
                    imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-muted">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                    <Link
                      to={`/blog/${post.slug}`}
                      className="hover:text-brand-green transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-body leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-divider-subtle">
                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-green hover:text-ink transition-colors"
                >
                  <span>Read Dispatch</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
