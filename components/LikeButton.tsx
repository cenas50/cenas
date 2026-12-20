import { toggleLike } from '@/app/actions';
import type { Video } from '@/lib/data';

export default function LikeButton({
  video,
  userEmail,
}: {
  video: Video;
  userEmail?: string;
}) {
  const liked = !!userEmail && video.likes.includes(userEmail);
  return (
    <form action={toggleLike.bind(null, video.id)}>
      <button className={liked ? 'btn liked' : 'btn'}>
        {liked ? '♥' : '♡'} {video.likes.length}
      </button>
    </form>
  );
}
