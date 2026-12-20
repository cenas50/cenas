import { login, register } from '@/app/actions';

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return (
    <>
      <h1>Entrar</h1>
      {searchParams.error && <div className="error">{searchParams.error}</div>}
      <form action={login} className="form">
        <label>Email<input name="email" type="email" required /></label>
        <label>Palavra-passe<input name="password" type="password" required /></label>
        <button className="btn primary">Entrar</button>
      </form>

      <h2 style={{ marginTop: 32 }}>Criar conta</h2>
      <form action={register} className="form">
        <label>Email<input name="email" type="email" required /></label>
        <label>Palavra-passe (mínimo 6)<input name="password" type="password" minLength={6} required /></label>
        <button className="btn">Criar conta</button>
      </form>
    </>
  );
}
