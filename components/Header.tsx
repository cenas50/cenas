import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { store } from '@/lib/data';
import { logout } from '@/app/actions';

export default function Header() {
  const user = getUser();
  const image = store.settings.headerImage;
  return (
    <header>
      <div className="topbar">
        <Link href="/" className="brand">Cenas</Link>
        <div className="auth">
          {user ? (
            <>
              <span>{user.email}</span>
              <form action={logout}>
                <button className="btn">Sair</button>
              </form>
            </>
          ) : (
            <Link href="/login" className="btn primary">Entrar</Link>
          )}
        </div>
      </div>
      <div
        className="banner"
        style={image ? { backgroundImage: `url(${image})` } : undefined}
      />
    </header>
  );
}
