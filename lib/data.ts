import crypto from 'crypto';
import { hashPassword } from './auth';

export type Placement = 'home' | 'reels';

export type Video = {
  id: string;
  title: string;
  description: string;
  src: string;
  thumb: string; // vazio = miniatura automática (primeiro frame do vídeo)
  placement: Placement;
  likes: string[]; // emails de quem gostou
  createdAt: string;
};

export type Comment = {
  id: string;
  videoId: string;
  author: string;
  text: string;
  createdAt: string;
};

export type StoredUser = {
  email: string;
  role: 'admin' | 'user';
  salt: string;
  hash: string;
};

type Store = {
  users: StoredUser[];
  videos: Video[];
  comments: Comment[];
  settings: { headerImage: string };
};

const sample = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample';

function init(): Store {
  const salt = crypto.randomBytes(8).toString('hex');
  const email = (process.env.ADMIN_EMAIL ?? 'admin@cenas.local').toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'admin123';
  const now = new Date().toISOString();
  const video = (
    id: string,
    title: string,
    description: string,
    file: string,
    placement: Placement,
  ): Video => ({
    id,
    title,
    description,
    src: `${sample}/${file}`,
    thumb: '',
    placement,
    likes: [],
    createdAt: now,
  });
  return {
    users: [{ email, role: 'admin', salt, hash: hashPassword(password, salt) }],
    videos: [
      video('1', 'Big Buck Bunny', 'Vídeo de exemplo. Apaga-o no painel admin.', 'BigBuckBunny.mp4', 'home'),
      video('2', 'Elephants Dream', 'Outro vídeo de exemplo.', 'ElephantsDream.mp4', 'home'),
      video('3', 'Blazes', 'Exemplo curto para a aba REELS.', 'ForBiggerBlazes.mp4', 'reels'),
      video('4', 'Escapes', 'Exemplo curto para a aba REELS.', 'ForBiggerEscapes.mp4', 'reels'),
    ],
    comments: [],
    settings: { headerImage: '' },
  };
}

const g = globalThis as unknown as { __cenas?: Store };
export const store: Store = (g.__cenas ??= init());

export const videosBy = (placement: Placement) =>
  store.videos.filter((v) => v.placement === placement);
