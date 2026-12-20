import Link from 'next/link';
import { notFound } from 'next/navigation';
import { store } from '@/lib/data';
import { getUser } from '@/lib/auth';
import { addComment } from '@/app/actions';
import LikeButton from '@/components/LikeButton';

export default function VideoPage({ params }: { params: { id: string } }) {
  const video = store.videos.find((v) => v.id === params.id);
  if (!video) notFound();
  const user = getUser();
  const comments = store.comments.filter((c) => c.videoId === video.id);

  return (
    <div className="watch">
      <video
        controls
        playsInline
        src={video.src}
        poster={video.thumb || undefined}
      />
      <div className="meta">
        <h1>{video.title}</h1>
        <LikeButton video={video} userEmail={user?.email} />
      </div>
      <p className="desc">{video.description}</p>

      <section className="comments">
        <h2>Comentários ({comments.length})</h2>
        {user ? (
          <form action={addComment} className="form">
            <input type="hidden" name="videoId" value={video.id} />
            <textarea name="text" rows={3} maxLength={500} placeholder="Escreve um comentário" required />
            <button className="btn primary">Comentar</button>
          </form>
        ) : (
          <p>
            <Link href="/login" className="btn">Entra</Link> para gostar e comentar.
          </p>
        )}
        {comments.map((c) => (
          <div key={c.id} className="comment">
            <b>{c.author}</b>
            <small>{new Date(c.createdAt).toLocaleString('pt-PT')}</small>
            <div>{c.text}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
