'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { store, type Placement } from '@/lib/data';
import {
  createSession,
  destroySession,
  getUser,
  hashPassword,
  safeEqual,
} from '@/lib/auth';

const refresh = () => revalidatePath('/', 'layout');

function requireUser() {
  const user = getUser();
  if (!user) redirect('/login');
  return user;
}

function requireAdmin() {
  const user = requireUser();
  if (user.role !== 'admin') redirect('/');
  return user;
}

const VIDEO_EXT = ['.mp4', '.webm', '.mov'];
const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

// Provisório: grava em public/uploads. Com o Supabase passa a ser Storage.
async function saveFile(value: FormDataEntryValue | null, prefix: string, allowed: string[]) {
  if (!(value instanceof File) || value.size === 0) return '';
  const ext = path.extname(value.name).toLowerCase();
  if (!allowed.includes(ext)) return '';
  const name = `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await value.arrayBuffer()));
  return `/uploads/${name}`;
}

/* ---------- Conta ---------- */

export async function login(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const user = store.users.find((u) => u.email === email);
  if (!user || !safeEqual(hashPassword(password, user.salt), user.hash)) {
    redirect('/login?error=Email ou palavra-passe incorretos');
  }
  createSession({ email: user.email, role: user.role });
  redirect('/');
}

export async function register(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  if (!email.includes('@') || password.length < 6) {
    redirect('/login?error=Email inválido ou palavra-passe com menos de 6 caracteres');
  }
  if (store.users.some((u) => u.email === email)) {
    redirect('/login?error=Esse email já tem conta');
  }
  const salt = crypto.randomBytes(8).toString('hex');
  store.users.push({ email, role: 'user', salt, hash: hashPassword(password, salt) });
  createSession({ email, role: 'user' });
  redirect('/');
}

export async function logout() {
  destroySession();
  redirect('/');
}

/* ---------- Likes e comentários ---------- */

export async function toggleLike(videoId: string) {
  const user = requireUser();
  const video = store.videos.find((v) => v.id === videoId);
  if (!video) return;
  video.likes = video.likes.includes(user.email)
    ? video.likes.filter((e) => e !== user.email)
    : [...video.likes, user.email];
  refresh();
}

export async function addComment(formData: FormData) {
  const user = requireUser();
  const videoId = String(formData.get('videoId') ?? '');
  const text = String(formData.get('text') ?? '').trim().slice(0, 500);
  if (!text || !store.videos.some((v) => v.id === videoId)) return;
  store.comments.push({
    id: crypto.randomUUID(),
    videoId,
    author: user.email.split('@')[0],
    text,
    createdAt: new Date().toISOString(),
  });
  refresh();
}

/* ---------- Admin ---------- */

export async function createVideo(formData: FormData) {
  requireAdmin();
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const placement: Placement = formData.get('placement') === 'reels' ? 'reels' : 'home';
  const url = String(formData.get('url') ?? '').trim();
  const src = (await saveFile(formData.get('video'), 'video', VIDEO_EXT)) || url;
  if (!title || !src) redirect('/admin?error=Indica um título e um vídeo (ficheiro ou link)');
  const thumb = await saveFile(formData.get('thumb'), 'thumb', IMAGE_EXT);
  store.videos.unshift({
    id: crypto.randomUUID(),
    title,
    description,
    src,
    thumb,
    placement,
    likes: [],
    createdAt: new Date().toISOString(),
  });
  refresh();
  redirect('/admin');
}

export async function movePlacement(videoId: string) {
  requireAdmin();
  const video = store.videos.find((v) => v.id === videoId);
  if (!video) return;
  video.placement = video.placement === 'home' ? 'reels' : 'home';
  refresh();
}

export async function deleteVideo(videoId: string) {
  requireAdmin();
  store.videos = store.videos.filter((v) => v.id !== videoId);
  store.comments = store.comments.filter((c) => c.videoId !== videoId);
  refresh();
}

export async function setHeaderImage(formData: FormData) {
  requireAdmin();
  const image = await saveFile(formData.get('image'), 'header', IMAGE_EXT);
  if (image) store.settings.headerImage = image;
  refresh();
}
