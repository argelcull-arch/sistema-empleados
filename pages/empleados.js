import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

const TIPOS_SANGRE = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const emptyForm = {
  emp_cedula: '', emp_nombre: '', emp_apellido: '',
  emp_direccion: '', emp_telefono: '', emp_tipo_sangre: '', emp_sueldo: ''
};

export default function Empleados() {
  const router = useRouter();
  const [empleados, setEmpleados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState('');
  const [buscar, setBuscar] = useState('');
  const [usuario, setUsuario] = useState('');

  useEffect(() => {
    const u = sessionStorage.getItem('usuario');
    if (!u) { router.push('/'); return; }
    setUsuario(u);
  }, [router]);

  const fetchEmpleados = useCallback(async (q = '') => {
    setLoading(true);
    const url = q ? `/api/empleados?buscar=${encodeURIComponent(q)}` : '/api/empleados';
    const res = await fetch(url);
    const data = await res.json();
    setEmpleados(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchEmpleados(); }, [fetchEmpleados]);

  const handleBuscar = (e) => {
    e.preventDefault();
    fetchEmpleados(buscar);
  };

  const validate = () => {
    const errs = {};
    if (!form.emp_cedula.trim()) errs.emp_cedula = 'Cédula requerida.';
    if (!form.emp_nombre.trim()) errs.emp_nombre = 'Nombre requerido.';
    if (!form.emp_apellido.trim()) errs.emp_apellido = 'Apellido requerido.';
    if (form.emp_sueldo && isNaN(Number(form.emp_sueldo))) errs.emp_sueldo = 'Sueldo debe ser un número.';
    return errs;
  };

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setErrors({});
    setApiError('');
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setForm({
      emp_cedula: emp.emp_cedula || '',
      emp_nombre: emp.emp_nombre || '',
      emp_apellido: emp.emp_apellido || '',
      emp_direccion: emp.emp_direccion || '',
      emp_telefono: emp.emp_telefono || '',
      emp_tipo_sangre: emp.emp_tipo_sangre || '',
      emp_sueldo: emp.emp_sueldo || ''
    });
    setEditId(emp.emp_id);
    setErrors({});
    setApiError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `/api/empleados/${editId}` : '/api/empleados';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (!res.ok) { setApiError(data.error || 'Error al guardar.'); return; }

    setSuccess(editId ? 'Empleado actualizado correctamente.' : 'Empleado registrado correctamente.');
    setShowModal(false);
    fetchEmpleados(buscar);
    setTimeout(() => setSuccess(''), 3000);
  };

  const confirmDelete = (id) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/empleados/${deleteId}`, { method: 'DELETE' });
    if (res.ok) {
      setSuccess('Empleado eliminado correctamente.');
      fetchEmpleados(buscar);
      setTimeout(() => setSuccess(''), 3000);
    }
    setShowDeleteModal(false);
    setDeleteId(null);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('usuario');
    router.push('/');
  };

  return (
    <>
      <Head>
        <title>Gestión de Empleados</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" />
      </Head>

      {/* Navbar */}
      <nav className="navbar navbar-dark px-4 py-3" style={{ background: 'linear-gradient(90deg,#1a237e,#0288d1)' }}>
        <div className="container-fluid">
          <span className="navbar-brand fw-bold fs-5">
            <i className="bi bi-people-fill me-2"></i>Sistema de Gestión de Empleados
          </span>
          <div className="d-flex align-items-center gap-3">
            <span className="text-white-50 small"><i className="bi bi-person-circle me-1"></i>{usuario}</span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1"></i>Salir
            </button>
          </div>
        </div>
      </nav>

      <div className="container-fluid py-4 px-4">

        {/* Alerts */}
        {success && (
          <div className="alert alert-success alert-dismissible d-flex align-items-center gap-2 py-2">
            <i className="bi bi-check-circle-fill"></i>{success}
            <button type="button" className="btn-close ms-auto" onClick={() => setSuccess('')}></button>
          </div>
        )}

        {/* Header */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <div>
            <h4 className="fw-bold mb-0"><i className="bi bi-table me-2 text-primary"></i>Empleados</h4>
            <p className="text-muted small mb-0">{empleados.length} registro(s) encontrado(s)</p>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            {/* Búsqueda */}
            <form onSubmit={handleBuscar} className="d-flex gap-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Buscar por cédula, nombre o apellido..."
                value={buscar}
                onChange={e => setBuscar(e.target.value)}
                style={{ minWidth: 260 }}
              />
              <button type="submit" className="btn btn-outline-primary btn-sm">
                <i className="bi bi-search"></i>
              </button>
              {buscar && (
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => { setBuscar(''); fetchEmpleados(); }}>
                  <i className="bi bi-x"></i>
                </button>
              )}
            </form>
            <button className="btn btn-primary btn-sm" onClick={openCreate}>
              <i className="bi bi-plus-lg me-1"></i>Nuevo Empleado
            </button>
          </div>
        </div>

        {/* Tabla */}
        <div className="card border-0 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead style={{ background: '#f0f4ff' }}>
                <tr>
                  <th className="ps-3">#</th>
                  <th>Cédula</th>
                  <th>Nombre</th>
                  <th>Apellido</th>
                  <th>Dirección</th>
                  <th>Teléfono</th>
                  <th>Tipo Sangre</th>
                  <th>Sueldo</th>
                  <th className="text-center pe-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} className="text-center py-5 text-muted">
                    <span className="spinner-border spinner-border-sm me-2"></span>Cargando...
                  </td></tr>
                ) : empleados.length === 0 ? (
                  <tr><td colSpan={9} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>No se encontraron empleados.
                  </td></tr>
                ) : empleados.map((emp, i) => (
                  <tr key={emp.emp_id}>
                    <td className="ps-3 text-muted small">{i + 1}</td>
                    <td><span className="badge bg-light text-dark border">{emp.emp_cedula}</span></td>
                    <td className="fw-semibold">{emp.emp_nombre}</td>
                    <td>{emp.emp_apellido}</td>
                    <td className="text-muted small">{emp.emp_direccion || '—'}</td>
                    <td>{emp.emp_telefono || '—'}</td>
                    <td>
                      {emp.emp_tipo_sangre ? (
                        <span className="badge rounded-pill text-bg-danger">{emp.emp_tipo_sangre}</span>
                      ) : '—'}
                    </td>
                    <td className="fw-semibold text-success">
                      {emp.emp_sueldo ? `$${Number(emp.emp_sueldo).toFixed(2)}` : '—'}
                    </td>
                    <td className="text-center pe-3">
                      <button className="btn btn-sm btn-outline-warning me-1" title="Editar" onClick={() => openEdit(emp)}>
                        <i className="bi bi-pencil-fill"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" title="Eliminar" onClick={() => confirmDelete(emp.emp_id)}>
                        <i className="bi bi-trash-fill"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Crear/Editar */}
      {showModal && (
        <div className="modal-backdrop-custom" onClick={() => setShowModal(false)}>
          <div className="modal-dialog-custom card shadow-lg border-0" onClick={e => e.stopPropagation()}>
            <div className="card-header d-flex justify-content-between align-items-center py-3" style={{ background: 'linear-gradient(90deg,#1a237e,#0288d1)' }}>
              <h5 className="mb-0 text-white fw-semibold">
                <i className={`bi ${editId ? 'bi-pencil-fill' : 'bi-person-plus-fill'} me-2`}></i>
                {editId ? 'Editar Empleado' : 'Registrar Empleado'}
              </h5>
              <button className="btn-close btn-close-white btn-sm" onClick={() => setShowModal(false)}></button>
            </div>
            <div className="card-body p-4">
              {apiError && (
                <div className="alert alert-danger py-2 d-flex gap-2">
                  <i className="bi bi-exclamation-triangle-fill"></i>{apiError}
                </div>
              )}
              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Cédula <span className="text-danger">*</span></label>
                    <input type="text" className={`form-control ${errors.emp_cedula ? 'is-invalid' : ''}`}
                      value={form.emp_cedula} onChange={e => { setForm({...form, emp_cedula: e.target.value}); setErrors({...errors, emp_cedula: ''}); }}
                      placeholder="0000000000000" maxLength={13} />
                    {errors.emp_cedula && <div className="invalid-feedback">{errors.emp_cedula}</div>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Tipo de Sangre</label>
                    <select className="form-select" value={form.emp_tipo_sangre} onChange={e => setForm({...form, emp_tipo_sangre: e.target.value})}>
                      <option value="">Seleccionar...</option>
                      {TIPOS_SANGRE.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Nombre <span className="text-danger">*</span></label>
                    <input type="text" className={`form-control ${errors.emp_nombre ? 'is-invalid' : ''}`}
                      value={form.emp_nombre} onChange={e => { setForm({...form, emp_nombre: e.target.value}); setErrors({...errors, emp_nombre: ''}); }}
                      placeholder="Juan" />
                    {errors.emp_nombre && <div className="invalid-feedback">{errors.emp_nombre}</div>}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Apellido <span className="text-danger">*</span></label>
                    <input type="text" className={`form-control ${errors.emp_apellido ? 'is-invalid' : ''}`}
                      value={form.emp_apellido} onChange={e => { setForm({...form, emp_apellido: e.target.value}); setErrors({...errors, emp_apellido: ''}); }}
                      placeholder="Pérez" />
                    {errors.emp_apellido && <div className="invalid-feedback">{errors.emp_apellido}</div>}
                  </div>
                  <div className="col-md-8">
                    <label className="form-label fw-semibold small">Dirección</label>
                    <input type="text" className="form-control"
                      value={form.emp_direccion} onChange={e => setForm({...form, emp_direccion: e.target.value})}
                      placeholder="Av. Principal 123" />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small">Teléfono</label>
                    <input type="text" className="form-control" maxLength={10}
                      value={form.emp_telefono} onChange={e => setForm({...form, emp_telefono: e.target.value})}
                      placeholder="0991234567" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Sueldo ($)</label>
                    <div className="input-group">
                      <span className="input-group-text">$</span>
                      <input type="number" step="0.01" min="0" className={`form-control ${errors.emp_sueldo ? 'is-invalid' : ''}`}
                        value={form.emp_sueldo} onChange={e => { setForm({...form, emp_sueldo: e.target.value}); setErrors({...errors, emp_sueldo: ''}); }}
                        placeholder="450.00" />
                      {errors.emp_sueldo && <div className="invalid-feedback">{errors.emp_sueldo}</div>}
                    </div>
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>
                    <i className="bi bi-x-lg me-1"></i>Cancelar
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <i className={`bi ${editId ? 'bi-check-lg' : 'bi-plus-lg'} me-1`}></i>
                    {editId ? 'Actualizar' : 'Registrar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminación */}
      {showDeleteModal && (
        <div className="modal-backdrop-custom">
          <div className="modal-dialog-custom card shadow-lg border-0" style={{ maxWidth: 400 }}>
            <div className="card-body p-4 text-center">
              <div className="delete-icon-wrap mb-3">
                <i className="bi bi-exclamation-triangle-fill text-danger" style={{ fontSize: 40 }}></i>
              </div>
              <h5 className="fw-bold">¿Está seguro de eliminar este empleado?</h5>
              <p className="text-muted small">Esta acción no se puede deshacer.</p>
              <div className="d-flex justify-content-center gap-3 mt-3">
                <button className="btn btn-light px-4" onClick={() => setShowDeleteModal(false)}>
                  <i className="bi bi-x-lg me-1"></i>Cancelar
                </button>
                <button className="btn btn-danger px-4" onClick={handleDelete}>
                  <i className="bi bi-trash-fill me-1"></i>Sí, eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .modal-backdrop-custom {
          position: fixed; inset: 0; z-index: 1050;
          background: rgba(0,0,0,0.5);
          display: flex; align-items: center; justify-content: center;
          padding: 1rem;
        }
        .modal-dialog-custom {
          width: 100%; max-width: 680px;
          border-radius: 12px; overflow: hidden;
        }
        .btn-primary { background: linear-gradient(135deg,#1565c0,#0288d1); border: none; }
        .btn-primary:hover { opacity: 0.9; }
        tbody tr:hover { background: #f8f9ff; }
      `}</style>
    </>
  );
}
