import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { store } from '@/lib/data';
import {
  createVideo,
  deleteVideo,
  movePlacement,
  setHeaderImage,
} from '@/app/actions';

export default function AdminPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const user = getUser();
  if (!user || user.role !== 'admin') redirect('/login');

  const stats = [
    ['Vídeos', store.videos.length],
    ['Página inicial', store.videos.filter((v) => v.placement === 'home').length],
    ['REELS', store.videos.filter((v) => v.placement === 'reels').length],
    ['Gostos', store.videos.reduce((total, v) => total + v.likes.length, 0)],
  ];

  return (
    <>
      <h1>Painel admin</h1>
      {searchParams.error && <div className="error">{searchParams.error}</div>}

      <div className="stats">
        {stats.map(([label, value]) => (
          <div key={label} className="stat"><b>{value}</b>{label}</div>
        ))}
      </div>

      <div className="admin-forms">
        <section className="panel">
          <h2>Novo vídeo</h2>
          <form action={createVideo} className="form">
            <label>Título<input name="title" required /></label>
            <label>Descrição<textarea name="description" rows={3} /></label>
            <label>Ficheiro de vídeo (mp4, webm ou mov)<input name="video" type="file" accept="video/*" /></label>
            <label>ou link do vídeo<input name="url" type="url" placeholder="https://..." /></label>
            <label>Miniatura (opcional, se vazio usa o primeiro frame)<input name="thumb" type="file" accept="image/*" /></label>
            <label>Onde mostrar
              <select name="placement" defaultValue="home">
                <option value="home">Página inicial</option>
                <option value="reels">REELS</option>
              </select>
            </label>
            <button className="btn primary">Publicar</button>
          </form>
        </section>

        <section className="panel">
          <h2>Imagem do cabeçalho</h2>
          <form action={setHeaderImage} className="form">
            <label>Foto retangular (jpg, png ou webp)<input name="image" type="file" accept="image/*" required /></label>
            <button className="btn primary">Guardar imagem</button>
          </form>
        </section>
      </div>

      <section className="panel">
        <h2>Vídeos ({store.videos.length})</h2>
        {store.videos.map((v) => (
          <div key={v.id} className="row">
            <div>
              <Link href={`/video/${v.id}`}><b>{v.title}</b></Link>
              <div>
                <span className="badge">
                  {v.placement === 'home' ? 'Página inicial' : 'REELS'} · ♥ {v.likes.length}
                </span>
              </div>
            </div>
            <div className="actions">
              <form action={movePlacement.bind(null, v.id)}>
                <button className="btn">
                  Mover para {v.placement === 'home' ? 'REELS' : 'Início'}
                </button>
              </form>
              <form action={deleteVideo.bind(null, v.id)}>
                <button className="btn danger">Apagar</button>
              </form>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
