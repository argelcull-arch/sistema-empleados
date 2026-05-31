import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ correo: '', clave: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.correo || !form.clave) {
      setError('Por favor complete todos los campos.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Error al iniciar sesión.');
      } else {
        sessionStorage.setItem('usuario', data.correo);
        router.push('/empleados');
      }
    } catch {
      setError('Error de conexión. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Iniciar Sesión — Sistema de Empleados</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" />
      </Head>

      <div className="login-bg d-flex align-items-center justify-content-center min-vh-100">
        <div className="card login-card shadow-lg border-0">
          <div className="card-body p-5">
            <div className="text-center mb-4">
              <div className="login-icon-wrap mb-3">
                <i className="bi bi-people-fill login-icon"></i>
              </div>
              <h2 className="fw-bold text-dark mb-1">Sistema de Empleados</h2>
              <p className="text-muted small">Ingrese sus credenciales para continuar</p>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
                <i className="bi bi-exclamation-triangle-fill"></i>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label fw-semibold">Correo electrónico</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-envelope text-muted"></i>
                  </span>
                  <input
                    type="email"
                    name="correo"
                    className={`form-control border-start-0 ps-0 ${error ? 'is-invalid' : ''}`}
                    placeholder="admin@empresa.com"
                    value={form.correo}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Contraseña</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="bi bi-lock text-muted"></i>
                  </span>
                  <input
                    type="password"
                    name="clave"
                    className={`form-control border-start-0 ps-0 ${error ? 'is-invalid' : ''}`}
                    placeholder="••••••••"
                    value={form.clave}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold"
                disabled={loading}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2" role="status"></span>Verificando...</>
                ) : (
                  <><i className="bi bi-box-arrow-in-right me-2"></i>Iniciar Sesión</>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-bg {
          background: linear-gradient(135deg, #1a237e 0%, #1565c0 50%, #0288d1 100%);
          min-height: 100vh;
        }
        .login-card {
          width: 100%;
          max-width: 420px;
          border-radius: 16px;
        }
        .login-icon-wrap {
          width: 72px;
          height: 72px;
          background: linear-gradient(135deg, #1565c0, #0288d1);
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .login-icon {
          font-size: 32px;
          color: white;
        }
        .input-group-text {
          border-right: none !important;
        }
        .form-control:focus {
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.15);
        }
        .btn-primary {
          background: linear-gradient(135deg, #1565c0, #0288d1);
          border: none;
          border-radius: 8px;
          transition: opacity 0.2s;
        }
        .btn-primary:hover:not(:disabled) {
          opacity: 0.9;
        }
      `}</style>
    </>
  );
}
