import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { NewsArticle, NewsCategory } from '../types/news';

interface SubmitStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (article: NewsArticle) => void;
}

const CATEGORIES: Exclude<NewsCategory, 'All'>[] = ['World', 'Tech', 'Culture', 'Opinion'];

export function SubmitStoryModal({ isOpen, onClose, onPublish }: SubmitStoryModalProps) {
  const [title, setTitle] = useState('');
  const [deck, setDeck] = useState('');
  const [category, setCategory] = useState<Exclude<NewsCategory, 'All'>>('World');
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deck.trim() || !body.trim()) return;

    const paragraphs = body
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const newArticle: NewsArticle = {
      id: `user-${Date.now()}`,
      title: title.trim(),
      deck: deck.trim(),
      category,
      author: author.trim() || 'Community Contributor',
      authorTitle: 'Reader Dispatch',
      publishedAt: 'December 8, 2026',
      readTime: `${Math.max(1, Math.ceil(paragraphs.join(' ').split(' ').length / 180))} min read`,
      verdict: 'Reader Dispatch',
      tier: 'secondary',
      paragraphs: paragraphs.length > 0 ? paragraphs : [body.trim()],
      plausibilityCount: 1,
      isUserSubmitted: true,
    };

    onPublish(newArticle);
    setTitle('');
    setDeck('');
    setAuthor('');
    setBody('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-story-title"
    >
      <div
        className="w-full max-w-xl bg-[#FBF9F5] border border-stone-300 shadow-2xl text-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
          <div>
            <h2
              id="submit-story-title"
              className="font-[family-name:var(--font-display)] text-xl font-bold text-stone-900"
            >
              Submit a Reader Dispatch
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Publish a local report directly to today’s edition.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 -mr-2 text-stone-500 hover:text-stone-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="story-headline" className="block text-xs font-semibold text-stone-700 mb-1.5">
              Headline
            </label>
            <input
              id="story-headline"
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="City Council Approves New Downtown Protected Bike Lanes"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:outline-none focus:border-stone-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="story-category" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Section
              </label>
              <select
                id="story-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<NewsCategory, 'All'>)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:outline-none focus:border-stone-900"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="story-author" className="block text-xs font-semibold text-stone-700 mb-1.5">
                Byline
              </label>
              <input
                id="story-author"
                type="text"
                maxLength={60}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Eleanor Vance"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:outline-none focus:border-stone-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="story-deck" className="block text-xs font-semibold text-stone-700 mb-1.5">
              Subheadline
            </label>
            <input
              id="story-deck"
              type="text"
              required
              maxLength={200}
              value={deck}
              onChange={(e) => setDeck(e.target.value)}
              placeholder="A concise summary of the story and its local impact."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:outline-none focus:border-stone-900"
            />
          </div>

          <div>
            <label htmlFor="story-body" className="block text-xs font-semibold text-stone-700 mb-1.5">
              Article Body
            </label>
            <textarea
              id="story-body"
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your report in two or three paragraphs..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 focus:outline-none focus:border-stone-900 resize-y"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold bg-red-800 text-white hover:bg-red-900 transition-colors whitespace-nowrap shrink-0"
            >
              Publish Story
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
