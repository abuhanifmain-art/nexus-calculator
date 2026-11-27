import React, { cache } from "react";
import { fetchPostBySlugRest, fetchPostsRest, fetchUserRest, RestPost } from "../../../../lib/firebase-rest";
import { Link } from "../../../../i18n/routing";
import { ArrowLeft, User as UserIcon, Home, ChevronRight, Clock, Share2, MoreHorizontal } from "lucide-react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import 'highlight.js/styles/github-dark.css';

// Interactive client components
import { LikeButton } from "./LikeButton";
import { CommentsSection } from "./CommentsSection";
import { EditButton } from "./EditButton";
import { ShareButton } from "./ShareButton";
import { SubscribeButton } from "./SubscribeButton";
import { ReportButton } from "./ReportButton";
import { BookmarkButton } from "./BookmarkButton";
import { PollRenderer } from "./PollRenderer";
import { LinkRenderer } from "@/app/components/LinkRenderer";
import { AdminControls } from "./AdminControls";
import { RelatedPosts } from "./RelatedPosts";
import { CategoryPill } from "@/lib/categories";
import { ViewCounter } from "./ViewCounter";

export const revalidate = false;

export async function generateStaticParams() {
  try {
    const posts = await fetchPostsRest(undefined, 300);
    const locales = ['en', 'es', 'fr', 'de'];
    const params: { locale: string; slug: string }[] = [];
    for (const post of posts) {
      if (!post.slug) continue;
      for (const locale of locales) params.push({ locale, slug: post.slug });
    }
    if (params.length > 0) return params;
  } catch (err) {
    console.warn('[community generateStaticParams] fallback:', err);
  }
  return [{ locale: 'en', slug: '__placeholder__' }];
} // Cache discussion pages at the edge for 24 hours

interface UserProfile {
  displayName: string | null;
  photoURL: string | null;
  role?: string;
  badges?: string[];
}

const getPost = cache(async (slug: string): Promise<{ post: RestPost; author: UserProfile | null } | null> => {
  const post = await fetchPostBySlugRest(slug);
  if (!post) return null;
  
  let author: UserProfile | null = null;
  if (post.authorId) {
    author = await fetchUserRest(post.authorId);
  }
  
  return { post, author };
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string, slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const data = await getPost(slug);
  
  if (!data) {
    return {
      title: "Post Not Found | Nexus Community",
      robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
    };
  }
  
  const plainText = (data.post.content || '').replace(/<[^>]+>/g, ' ').trim();
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  const isIndexableQuality =
    wordCount >= 100 &&
    slug !== 'hello-cca921ec' &&
    !slug.startsWith('to-use-a-');

  const plainTextDescription = plainText.substring(0, 160) + (plainText.length > 160 ? '...' : '');
  const { getCanonicalAndAlternates, optimizeSerpTitle } = await import('@/lib/utils/seoUtils');

  return {
    title: optimizeSerpTitle(data.post.title, locale, 'page'),
    description: plainTextDescription,
    robots: {
      index: isIndexableQuality,
      follow: isIndexableQuality,
      googleBot: {
        index: isIndexableQuality,
        follow: isIndexableQuality,
      },
    },
    ...(isIndexableQuality ? { alternates: getCanonicalAndAlternates('/community/[slug]', locale, slug) } : {}),
    openGraph: {
      title: data.post.title,
      description: plainTextDescription,
      type: "article",
      authors: [data.author?.displayName || data.post.authorName || "Nexus Community Member"]
    }
  };
}

function timeAgo(timestamp: number) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
}

export default async function PostPage({ params }: { params: Promise<{ locale: string, slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const data = await getPost(slug);

  if (!data) {
    notFound();
  }

  const { post, author } = data;
  const rawBaseUrl = process.env.APP_URL || 'https://www.nexuscalculator.net';
  const baseUrl = rawBaseUrl.replace('://nexuscalculator.net', '://www.nexuscalculator.net').replace(/\/$/, '');
  const authorName = author?.displayName || post.authorName || "Community Member";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    "headline": post.title,
    "datePublished": new Date(post.createdAt).toISOString(),
    "author": {
      "@type": "Person",
      "name": authorName
    },
    "text": post.content.replace(/<[^>]+>/g, ''),
    "url": `${baseUrl}/${locale}/${locale === 'es' ? 'comunidad' : locale === 'fr' ? 'communaute' : locale === 'de' ? 'gemeinschaft' : 'community'}/${post.slug}`
  };

  return (
    <div className="bg-slate-50 dark:bg-[#0B1120] min-h-screen py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Breadcrumbs */}
        <nav className="flex items-center text-sm font-medium text-slate-500 dark:text-slate-400 mb-6 overflow-x-auto whitespace-nowrap">
          <Link href="/" className="hover:text-[#518231] transition-colors flex items-center gap-1.5">
            <Home size={14} />
            <span>Home</span>
          </Link>
          <ChevronRight size={14} className="mx-2 flex-shrink-0" />
          <Link href="/community" className="hover:text-[#518231] transition-colors">
            Community
          </Link>
          <ChevronRight size={14} className="mx-2 flex-shrink-0" />
          <span className="text-slate-900 dark:text-slate-200 truncate max-w-xs">{post.title}</span>
        </nav>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Content Area */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            <article className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
              
              <header className="px-6 py-8 md:px-10 border-b border-slate-100 dark:border-slate-800 relative">
                <div className="absolute top-6 right-6">
                  <EditButton postAuthorId={post.authorId} slug={post.slug} />
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <div className="text-sm text-[#518231] font-semibold">Discussion</div>
                  {post.category && (
                    <CategoryPill slug={post.category} />
                  )}
                  {post.isPinned && (
                    <span className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 text-xs font-extrabold px-2 py-0.5 rounded flex items-center gap-1 uppercase tracking-wider ml-2">
                      📌 Pinned
                    </span>
                  )}
                  {post.isLocked && (
                    <span className="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 text-xs font-extrabold px-2 py-0.5 rounded flex items-center gap-1 uppercase tracking-wider">
                      🔒 Locked
                    </span>
                  )}
                </div>

                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4 leading-tight pr-8">
                  {post.title}
                </h1>

                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {post.tags.map(tag => (
                      <span key={tag} className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center space-x-3">
                    {author?.photoURL ? (
                      <img src={author.photoURL} alt={authorName} className="w-11 h-11 rounded-full object-cover shadow-sm" />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center shadow-sm">
                        <UserIcon size={20} className="text-slate-500 dark:text-slate-300" />
                      </div>
                    )}
                    <div>
                      <div className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Link href={`/community/user/${post.authorId}` as any} className="hover:text-[#518231] transition-colors">
                          {authorName}
                        </Link>
                        {author?.role === 'admin' && (
                          <span className="bg-[#518231]/10 text-[#518231] dark:bg-[#518231]/20 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Admin</span>
                        )}
                        {author?.role === 'pro' && (
                          <span className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">Pro</span>
                        )}
                        {author?.badges?.includes('verified') && (
                          <span className="text-blue-500" title="Verified">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1.1 14.6l-4.2-4.2 1.4-1.4 2.8 2.8 5.8-5.8 1.4 1.4-7.2 7.2z"/></svg>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Clock size={12} />
                          {timeAgo(post.createdAt)}
                        </p>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <ViewCounter postId={post.id} initialCount={(post as any).viewCount || 0} />
                      </div>
                    </div>
                  </div>
                </div>
              </header>
              
              {/* Render Poll if it exists */}
              {(post as any).poll && (
                <div className="px-6 md:px-10 pt-8 pb-2">
                  <PollRenderer postId={post.id} initialPoll={(post as any).poll} />
                </div>
              )}

              <div 
                className="px-6 py-8 md:px-10 prose prose-slate dark:prose-invert max-w-none 
                  prose-headings:font-bold prose-a:text-[#518231] hover:prose-a:text-[#436a28] 
                  prose-p:leading-relaxed prose-pre:bg-[#0d1117] dark:prose-pre:bg-[#0d1117] prose-pre:border prose-pre:border-slate-200 dark:prose-pre:border-slate-700 prose-pre:text-slate-200
                  prose-blockquote:border-l-[#518231] prose-blockquote:bg-slate-50 dark:prose-blockquote:bg-slate-800/50 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg"
              >
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]} 
                  rehypePlugins={[rehypeRaw, rehypeHighlight]}
                  components={{
                    a: ({ node, ...props }) => <LinkRenderer {...props} />
                  }}
                >
                  {post.content}
                </ReactMarkdown>
              </div>

              <div className="px-6 py-4 md:px-10 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <LikeButton postId={post.id} postAuthorId={post.authorId} initialCount={post.upvotes || 0} slug={post.slug} />
                  <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>
                  <BookmarkButton postId={post.id} iconSize={18} />
                </div>
                <div className="flex items-center gap-2 md:gap-4">
                  <ReportButton targetType="post" targetId={post.id} />
                  <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 hidden sm:block"></div>
                  <SubscribeButton postId={post.id} initialSubscribers={(post as any).subscribers || []} />
                  <ShareButton title={post.title} text={`Check out this discussion on Nexus: ${post.title}`} />
                </div>
              </div>
            </article>

            {/* Threaded Comments Section */}
            <div className="mt-10">
              <AdminControls postId={post.id} isPinned={post.isPinned || false} isLocked={post.isLocked || false} />
              
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Discussion Thread</h3>
              <section>
                <CommentsSection postId={post.id} postAuthorId={post.authorId} slug={post.slug} isLocked={post.isLocked || false} />
              </section>
            </div>

            {/* Related Posts */}
            <RelatedPosts
              currentPostId={post.id}
              tags={post.tags || []}
              category={(post as any).category}
            />
          </div>

          {/* Right Sidebar (Author Info & Stats) */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sticky top-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">About the Author</h3>
              <div className="flex flex-col items-center text-center">
                {author?.photoURL ? (
                  <img src={author.photoURL} alt={authorName} className="w-20 h-20 rounded-full object-cover mb-3 shadow-md" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3 shadow-md">
                    <UserIcon size={32} className="text-slate-400" />
                  </div>
                )}
                <p className="text-lg font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2 mb-1">
                  {authorName}
                  {author?.badges?.includes('verified') && (
                    <span className="text-blue-500" title="Verified">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-1.1 14.6l-4.2-4.2 1.4-1.4 2.8 2.8 5.8-5.8 1.4 1.4-7.2 7.2z"/></svg>
                    </span>
                  )}
                </p>
                <p className="text-sm text-slate-500 mb-4 capitalize">
                  {author?.role === 'admin' ? 'Nexus Team' : (author?.role === 'pro' ? 'Pro Developer' : 'Community Member')}
                </p>
                <button className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-medium py-2 rounded-xl transition-colors">
                  View Profile
                </button>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">Want to contribute?</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                Have a similar issue or a great tip to share? Start your own discussion.
              </p>
              <Link
                href="/community/new"
                className="block w-full text-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:border-[#518231] dark:hover:border-[#518231] text-slate-900 dark:text-white hover:text-[#518231] font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                Create Post
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
