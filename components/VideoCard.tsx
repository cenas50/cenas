import Link from 'next/link';
import type { Video } from '@/lib/data';

export default function VideoCard({ video }: { video: Video }) {
  return (
    <Link href={`/video/${video.id}`} className="card">
      <div className="thumb">
        {video.thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={video.thumb} alt={video.title} />
        ) : (
          <video src={`${video.src}#t=0.5`} preload="metadata" muted playsInline />
        )}
      </div>
      <h3>{video.title}</h3>
      <p>{video.description}</p>
      <small>♥ {video.likes.length}</small>
    </Link>
  );
}
