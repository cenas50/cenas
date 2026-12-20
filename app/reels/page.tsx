import Link from 'next/link';
import { videosBy } from '@/lib/data';
import { getUser } from '@/lib/auth';
import LikeButton from '@/components/LikeButton';

export default function Reels() {
  const videos = videosBy('reels');
  const user = getUser();
  if (videos.length === 0) return <p>Ainda não há REELS.</p>;
  return (
    <div className="reels">
      {videos.map((v) => (
        <div key={v.id} className="reel">
          <video src={v.src} poster={v.thumb || undefined} controls loop playsInline preload="metadata" />
          <div className="info">
            <h3>{v.title}</h3>
            <p className="desc">{v.description}</p>
            <LikeButton video={v} userEmail={user?.email} />
            <p><Link href={`/video/${v.id}`}>Comentários</Link></p>
          </div>
        </div>
      ))}
    </div>
  );
}
