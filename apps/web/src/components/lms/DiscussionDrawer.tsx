import { useMemo, useState, type FormEvent } from 'react';
import { Hash, Heart, ImagePlus, Send, X } from 'lucide-react';
import type { DiscussionPost } from '../../data/lmsCatalog';
import { ActionButton } from '../buttons/ActionButton';

interface DiscussionDrawerProps {
  open: boolean;
  lessonTitle: string;
  posts: DiscussionPost[];
  onClose: () => void;
  onAddPost: (body: string, attachmentName?: string) => void;
  onLikePost: (postId: string) => void;
}

export function DiscussionDrawer({
  open,
  lessonTitle,
  posts,
  onClose,
  onAddPost,
  onLikePost,
}: DiscussionDrawerProps) {
  const [body, setBody] = useState('');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState('');

  const trendingTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.hashtags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries());
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (!activeTag) return posts;
    return posts.filter((p) => p.hashtags.includes(activeTag));
  }, [activeTag, posts]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    onAddPost(body, attachmentName || undefined);
    setBody('');
    setAttachmentName('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Lesson discussions drawer"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong flex h-full w-full max-w-lg flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between gap-4 p-5"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
              COURSE DISCUSSIONS
            </span>
            <h2 className="mt-1 font-heading text-base font-bold text-ink">{lessonTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close discussions drawer"
            className="rounded-full p-2 text-inkMuted hover:bg-hoverSurface hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Trending Hashtags (matching reference 00:57) */}
        <div
          className="space-y-2 p-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-inkSubtle">
            <Hash className="h-3 w-3 text-accent" aria-hidden="true" />
            Trending Tags
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className={`rounded-full px-2.5 py-1 font-mono text-[10px] ${
                activeTag === null ? 'bg-accent font-bold text-accentFg' : 'bg-canvas text-inkMuted'
              }`}
            >
              All ({posts.length})
            </button>
            {trendingTags.map(([tag, count]) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] ${
                  activeTag === tag ? 'bg-accent font-bold text-accentFg' : 'bg-canvas text-inkMuted'
                }`}
              >
                {tag} · {count}
              </button>
            ))}
          </div>
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="space-y-3 p-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <textarea
            rows={2}
            aria-label="Write a discussion comment"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a comment or tip... use #hashtags like #speedgraph to tag your post."
            className="w-full rounded-xl px-3.5 py-2.5 text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              border: '1px solid var(--border-subtle)',
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-inkMuted hover:text-ink">
              <ImagePlus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>{attachmentName || 'Attach Screenshot (Meta)'}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setAttachmentName(e.target.files?.[0]?.name ?? '')}
              />
            </label>
            <ActionButton
              type="submit"
              size="sm"
              icon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Post
            </ActionButton>
          </div>
        </form>

        {/* Thread List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {filteredPosts.length === 0 ? (
            <p className="py-8 text-center text-sm text-inkSubtle">
              No comments yet for this tag. Start the conversation!
            </p>
          ) : (
            filteredPosts.map((post) => (
              <div
                key={post.id}
                className="space-y-2 rounded-xl p-4"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold text-ink">
                    {post.author}{' '}
                    <span className="font-normal text-inkSubtle">{post.handle}</span>
                  </span>
                  <span className="text-[10px] text-inkSubtle">{post.timestampLabel}</span>
                </div>
                <p className="text-sm text-inkMuted">{post.body}</p>
                {post.attachmentName && (
                  <p className="font-mono text-[10px] text-accent">
                    Attached: {post.attachmentName}
                  </p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex flex-wrap gap-1.5">
                    {post.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[10px] text-accent"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onLikePost(post.id)}
                    className="inline-flex items-center gap-1 font-mono text-xs text-inkMuted hover:text-accent"
                  >
                    <Heart className="h-3.5 w-3.5 text-accent" />
                    <span>{post.likes}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
