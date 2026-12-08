import { useEffect, useState } from 'react';
import { Check, Share2, ThumbsUp, X } from 'lucide-react';
import { NewsArticle } from '../types/news';
import { EditorialImage } from './EditorialImage';

interface ArticleModalProps {
  article: NewsArticle | null;
  hasFlagged: boolean;
  onClose: () => void;
  onFlagPlausible: (id: string) => void;
}

export function ArticleModal({
  article,
  hasFlagged,
  onClose,
  onFlagPlausible,
}: ArticleModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (article) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [article, onClose]);

  if (!article) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${article.title} — The Metro Chronicle`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-[2px] flex items-start justify-center overflow-y-auto p-4 sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
    >
      <article
        className="relative w-full max-w-3xl bg-[#FBF9F5] text-stone-900 border border-stone-300 shadow-2xl my-4 sm:my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 sm:px-10 py-4 border-b border-stone-200">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="font-semibold text-red-800">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{article.verdict}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="p-2 -mr-2 text-stone-500 hover:text-stone-900 transition-colors rounded-md focus-visible:outline-2 focus-visible:outline-red-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 sm:px-12 py-8 sm:py-10">
          <h1
            id="article-modal-title"
            className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold leading-[1.15] tracking-tight text-stone-900 headline-balance"
          >
            {article.title}
          </h1>

          <p className="mt-4 font-[family-name:var(--font-serif)] text-lg sm:text-xl text-stone-600 leading-relaxed">
            {article.deck}
          </p>

          <div className="mt-6 pt-4 pb-6 border-y border-stone-200 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm">
              <span className="font-semibold text-stone-900">By {article.author}</span>
              <span className="text-stone-400 mx-2" aria-hidden="true">·</span>
              <span className="text-stone-600">{article.authorTitle}</span>
              <span className="text-stone-400 mx-2" aria-hidden="true">·</span>
              <span className="text-stone-500">{article.readTime}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 text-stone-700 hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Headline Copied' : 'Share'}</span>
              </button>
            </div>
          </div>

          {article.imageUrl && (
            <figure className="my-8">
              <EditorialImage
                src={article.imageUrl}
                alt={article.title}
                aspectClass="aspect-[16/10]"
                title={article.title}
              />
              {article.imageCaption && (
                <figcaption className="mt-2.5 text-xs font-[family-name:var(--font-serif)] italic text-stone-500">
                  {article.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          <div className="max-w-prose mx-auto space-y-5 font-[family-name:var(--font-serif)] text-[17px] leading-[1.75] text-stone-800">
            {article.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? 'first-letter:text-5xl first-letter:font-[family-name:var(--font-display)] first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-stone-900'
                    : ''
                }
              >
                {paragraph}
              </p>
            ))}

            {article.pullQuote && (
              <blockquote className="my-8 py-6 border-y border-stone-300 text-center font-[family-name:var(--font-display)] italic text-xl sm:text-2xl text-stone-900 leading-snug">
                {article.pullQuote}
              </blockquote>
            )}
          </div>

          <div className="mt-10 pt-6 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-stone-500">
              Published by The Metro Chronicle · Standards &amp; Ethics Policy
            </p>
            <button
              type="button"
              onClick={() => onFlagPlausible(article.id)}
              disabled={hasFlagged}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                hasFlagged
                  ? 'border-stone-200 bg-stone-100 text-stone-500 cursor-default'
                  : 'border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>
                {hasFlagged ? 'Recommended' : 'Recommend'} ·{' '}
                <span className="tabular-nums font-mono">{article.plausibilityCount}</span>
              </span>
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
