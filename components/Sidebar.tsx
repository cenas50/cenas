import Link from 'next/link';
import { getUser } from '@/lib/auth';

export default function Sidebar() {
  const user = getUser();
  return (
    <nav className="sidebar">
      <Link href="/">Início</Link>
      <Link href="/reels">REELS</Link>
      {user?.role === 'admin' && <Link href="/admin">Admin</Link>}
    </nav>
  );
}
