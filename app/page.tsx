import VideoCard from '@/components/VideoCard';
import { videosBy } from '@/lib/data';

export default function Home() {
  const videos = videosBy('home');
  return (
    <>
      <h1>Vídeos</h1>
      {videos.length === 0 ? (
        <p>Ainda não há vídeos na página inicial.</p>
      ) : (
        <div className="grid">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      )}
    </>
  );
}
