import React, { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowDownUp, ArrowUpRight, BriefcaseBusiness, Building2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, MoreHorizontal, Plus, Search, SlidersHorizontal, UserRound, UsersRound, X } from 'lucide-react';

const departments = ['Design', 'Engineering', 'Marketing', 'People', 'Product', 'Sales'];
const emptyEmployee = { name: '', email: '', role: '', department: 'Design', status: 'Active', joined: new Date().toISOString().slice(0, 10) };

async function requestEmployees(path = '', options = {}) {
  const response = await fetch(`/api/employees${path}`, options);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.status === 204 ? null : response.json();
}

function Avatar({ employee, small = false }) {
  const [failed, setFailed] = useState(false);
  const initials = employee.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  return <span className={`avatar ${small ? 'avatar-small' : ''}`}>{employee.image && !failed ? <img src={employee.image} alt="" onError={() => setFailed(true)} /> : initials}</span>;
}

function EmployeeModal({ employee, onClose, onSave, saving, error }) {
  const [form, setForm] = useState(employee || emptyEmployee);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-header"><div><span className="eyebrow">YOUR TEAM</span><h2 id="modal-title">{employee ? 'Edit employee' : 'Add an employee'}</h2><p>Keep your team directory up to date.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
      <form onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
        <div className="form-grid">
          <label>Full name<input name="name" value={form.name} onChange={update} placeholder="e.g. Alex Morgan" required /></label>
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} placeholder="alex@company.com" required /></label>
          <label>Job title<input name="role" value={form.role} onChange={update} placeholder="e.g. Product Designer" required /></label>
          <label>Department<select name="department" value={form.department} onChange={update}>{departments.map((department) => <option key={department}>{department}</option>)}</select></label>
          <label>Status<select name="status" value={form.status} onChange={update}><option>Active</option><option>On leave</option></select></label>
          <label>Join date<input name="joined" type="date" value={form.joined} onChange={update} required /></label>
        </div>
        {error && <div className="storage-warning" role="alert">{error}</div>}
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose} disabled={saving}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : employee ? 'Save changes' : 'Add employee'}</button></div>
      </form>
    </div>
  </div>;
}

function App() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All departments');
  const [status, setStatus] = useState('All employees');
  const [sortAscending, setSortAscending] = useState(true);
  const [modal, setModal] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    requestEmployees('', { signal: controller.signal })
      .then((data) => { setEmployees(data); setError(''); })
      .catch((failure) => { if (failure.name !== 'AbortError') setError('Could not load employees. Check the server connection.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [loadAttempt]);

  const filtered = employees.filter((employee) => {
    const matchesSearch = `${employee.name} ${employee.email} ${employee.role} ${employee.department}`.toLowerCase().includes(search.toLowerCase().trim());
    return matchesSearch && (department === 'All departments' || employee.department === department) && (status === 'All employees' || employee.status === status);
  }).sort((first, second) => sortAscending ? first.name.localeCompare(second.name) : second.name.localeCompare(first.name));
  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeCount = employees.filter((employee) => employee.status === 'Active').length;
  const departmentCount = new Set(employees.map((employee) => employee.department)).size;

  async function saveEmployee(form) {
    const cleaned = { ...form, name: form.name.trim(), email: form.email.trim(), role: form.role.trim() };
    if (!cleaned.name || !cleaned.email || !cleaned.role) return;
    setSaving(true);
    setSaveError('');
    try {
      const saved = await requestEmployees(modal.employee ? `/${encodeURIComponent(modal.employee.id)}` : '', {
        method: modal.employee ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cleaned),
      });
      setEmployees((current) => modal.employee ? current.map((employee) => employee.id === saved.id ? saved : employee) : [...current, saved]);
      setModal(null);
    } catch {
      setSaveError('Could not save this employee. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function removeEmployee(employee) {
    if (!window.confirm(`Remove ${employee.name} from the directory?`)) return;
    try {
      await requestEmployees(`/${encodeURIComponent(employee.id)}`, { method: 'DELETE' });
      setEmployees((current) => current.filter((item) => item.id !== employee.id));
      setError('');
    } catch {
      setError('Could not remove this employee. Please try again.');
    }
  }

  function exportCsv() {
    const rows = [['Name', 'Email', 'Job title', 'Department', 'Status', 'Join date'], ...filtered.map(({ name, email, role, department: team, status: state, joined }) => [name, email, role, team, state, joined])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/^[\t\r\n ]*[=+@-]/, "'$&").replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a'); link.href = url; link.download = 'employees.csv'; link.click(); URL.revokeObjectURL(url);
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><span></span><span></span><span></span><span></span></div><div>people<span>&</span>co.<small>WORKSPACE</small></div></div>
      <div className="workspace-switch"><div className="workspace-icon">P</div><div><strong>People & Co.</strong><small>Team workspace</small></div><ChevronDown size={16} /></div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation"><button className="nav-item active" onClick={() => { setStatus('All employees'); setDepartment('All departments'); setSearch(''); setPage(1); }}><UsersRound size={18} /> People <span className="nav-count">{employees.length}</span></button></nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><div className="note-icon"><CircleHelp size={17} /></div><strong>A little more connected.</strong><p>Good work starts with great people.</p></div><div className="sidebar-profile"><div className="profile-avatar">PC</div><div><strong>People & Co.</strong><small>Team workspace</small></div><MoreHorizontal size={18} /></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>People</strong></div><div className="topbar-right"><span className="online-dot"></span><span>YOUR WORKSPACE</span><div className="top-avatar">PC</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow heading-eyebrow"><span></span> YOUR PEOPLE, ALL IN ONE PLACE</div><h1>People directory<span>.</span></h1><p>Get to know the people behind the great work.</p></div><button className="button button-primary add-button" disabled={loading} onClick={() => { setSaveError(''); setModal({ employee: null }); }}><Plus size={17} /> Add employee</button></div>
        {error && <div className="storage-warning" role="alert">{error} <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>Retry</button></div>}
        <section className="stats" aria-label="Team summary"><div className="stat"><div className="stat-icon stat-icon-green"><UsersRound size={19} /></div><div><span>Total people</span><strong>{String(employees.length).padStart(2, '0')}</strong></div><ArrowUpRight className="stat-arrow" size={17} /></div><div className="stat"><div className="stat-icon stat-icon-peach"><BriefcaseBusiness size={19} /></div><div><span>Active employees</span><strong>{String(activeCount).padStart(2, '0')}</strong></div><span className="stat-tag"><span></span> Active</span></div><div className="stat"><div className="stat-icon stat-icon-lavender"><Building2 size={19} /></div><div><span>Departments</span><strong>{String(departmentCount).padStart(2, '0')}</strong></div><span className="stat-caption">Across your team</span></div></section>
        <section className="directory" aria-labelledby="directory-title"><div className="directory-heading"><div><div className="section-kicker">THE DIRECTORY <span></span> YOUR TEAM</div><h2 id="directory-title">All employees <span>{filtered.length}</span></h2><p>A little introduction to everyone on the team.</p></div><button className="button button-secondary export-button" onClick={exportCsv}><ArrowDownToLine size={16} /> Export CSV</button></div>
          <div className="toolbar"><div className="search-box"><Search size={18} /><input aria-label="Search employees" placeholder="Search by name, role, or email..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /><span className="search-hint">/</span></div><div className="filters"><label className="select-wrap"><SlidersHorizontal size={16} /><select aria-label="Filter by department" value={department} onChange={(event) => { setDepartment(event.target.value); setPage(1); }}><option>All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label><label className="select-wrap"><select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option>All employees</option><option>Active</option><option>On leave</option></select><ChevronDown size={14} /></label></div></div>
          <div className="table-scroll"><table><thead><tr><th><button className="sort-button" onClick={() => setSortAscending(!sortAscending)}>NAME <ArrowDownUp size={13} /></button></th><th>JOB TITLE</th><th>DEPARTMENT</th><th>STATUS</th><th>DATE JOINED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visible.map((employee) => <tr key={employee.id}><td><div className="person"><Avatar employee={employee} /><div><strong>{employee.name}</strong><span>{employee.email}</span></div></div></td><td className="role-cell">{employee.role}</td><td><span className={`department-badge department-${employee.department.toLowerCase()}`}>{employee.department}</span></td><td><span className={`status-badge ${employee.status === 'Active' ? 'status-active' : 'status-leave'}`}><span></span>{employee.status}</span></td><td className="date-cell">{new Date(`${employee.joined}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td><td className="action-cell"><button className="icon-button" aria-label={`Actions for ${employee.name}`} aria-expanded={openMenu === employee.id} onClick={() => setOpenMenu(openMenu === employee.id ? null : employee.id)}><MoreHorizontal size={19} /></button>{openMenu === employee.id && <div className="action-menu"><button onClick={() => { setSaveError(''); setModal({ employee }); setOpenMenu(null); }}>Edit employee</button><button className="delete-action" onClick={() => { removeEmployee(employee); setOpenMenu(null); }}>Remove employee</button></div>}</td></tr>)}</tbody></table>{visible.length === 0 && <div className="empty-state"><UserRound size={24} /><strong>{loading ? 'Loading employees...' : 'No employees found'}</strong>{!loading && <span>Try adjusting your search or filters.</span>}</div>}</div>
          <div className="pagination"><span>Showing <strong>{filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)}</strong> of <strong>{filtered.length}</strong> people</span><div><button className="page-button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button><span className="page-number">{currentPage}</span><button className="page-button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} aria-label="Next page"><ChevronRight size={16} /></button></div></div>
        </section>
        <footer><span>Made for the people who make it happen <span className="footer-spark">✳</span></span><span>PEOPLE & CO. <span className="footer-divider">/</span> PEOPLE FIRST, ALWAYS.</span></footer>
      </div>
    </main>
    {modal && <EmployeeModal employee={modal.employee} onClose={() => { if (!saving) setModal(null); }} onSave={saveEmployee} saving={saving} error={saveError} />}
  </div>;
}

export default App;