import React, { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowDownUp, ArrowUpRight, BriefcaseBusiness, Building2, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, MoreHorizontal, Plus, Search, SlidersHorizontal, UserRound, UsersRound, X } from 'lucide-react';

const initialEmployees = [
  { id: 'EMP-001', name: 'Olivia Rhye', email: 'olivia.rhye@company.com', role: 'Product Designer', department: 'Design', status: 'Active', joined: '2022-01-20', image: 'https://i.pravatar.cc/80?img=47' },
  { id: 'EMP-002', name: 'Phoenix Baker', email: 'phoenix.baker@company.com', role: 'Engineering Manager', department: 'Engineering', status: 'Active', joined: '2021-06-14', image: 'https://i.pravatar.cc/80?img=12' },
  { id: 'EMP-003', name: 'Lana Steiner', email: 'lana.steiner@company.com', role: 'People Partner', department: 'People', status: 'Active', joined: '2022-03-08', image: 'https://i.pravatar.cc/80?img=44' },
  { id: 'EMP-004', name: 'Demi Wilkinson', email: 'demi.wilkinson@company.com', role: 'Marketing Lead', department: 'Marketing', status: 'On leave', joined: '2021-11-01', image: 'https://i.pravatar.cc/80?img=48' },
  { id: 'EMP-005', name: 'Candice Wu', email: 'candice.wu@company.com', role: 'Frontend Developer', department: 'Engineering', status: 'Active', joined: '2023-02-13', image: 'https://i.pravatar.cc/80?img=32' },
  { id: 'EMP-006', name: 'Natali Craig', email: 'natali.craig@company.com', role: 'Product Manager', department: 'Product', status: 'Active', joined: '2022-08-22', image: 'https://i.pravatar.cc/80?img=25' },
  { id: 'EMP-007', name: 'Drew Cano', email: 'drew.cano@company.com', role: 'Brand Designer', department: 'Design', status: 'Active', joined: '2023-05-15', image: 'https://i.pravatar.cc/80?img=13' },
  { id: 'EMP-008', name: 'Orlando Diggs', email: 'orlando.diggs@company.com', role: 'Sales Executive', department: 'Sales', status: 'On leave', joined: '2022-12-05', image: 'https://i.pravatar.cc/80?img=11' },
];

const storageKey = 'people-and-co-employees-v1';
const departments = ['Design', 'Engineering', 'Marketing', 'People', 'Product', 'Sales'];
const emptyEmployee = { name: '', email: '', role: '', department: 'Design', status: 'Active', joined: new Date().toISOString().slice(0, 10) };

function Avatar({ employee, small = false }) {
  const [failed, setFailed] = useState(false);
  const initials = employee.name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  return <span className={`avatar ${small ? 'avatar-small' : ''}`}>{employee.image && !failed ? <img src={employee.image} alt="" onError={() => setFailed(true)} /> : initials}</span>;
}

function EmployeeModal({ employee, onClose, onSave }) {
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
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit">{employee ? 'Save changes' : 'Add employee'}</button></div>
      </form>
    </div>
  </div>;
}

function App() {
  const [employees, setEmployees] = useState(() => {
    try { const saved = localStorage.getItem(storageKey); const parsed = saved && JSON.parse(saved); return Array.isArray(parsed) ? parsed : initialEmployees; } catch { return initialEmployees; }
  });
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All departments');
  const [status, setStatus] = useState('All employees');
  const [sortAscending, setSortAscending] = useState(true);
  const [modal, setModal] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [page, setPage] = useState(1);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(employees)); setStorageError(false); } catch { setStorageError(true); } }, [employees]);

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

  function saveEmployee(form) {
    const cleaned = { ...form, name: form.name.trim(), email: form.email.trim(), role: form.role.trim() };
    if (!cleaned.name || !cleaned.email || !cleaned.role) return;
    if (modal.employee) setEmployees(employees.map((employee) => employee.id === modal.employee.id ? cleaned : employee));
    else setEmployees([...employees, { ...cleaned, id: `EMP-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }]);
    setModal(null);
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
        <div className="page-heading"><div><div className="eyebrow heading-eyebrow"><span></span> YOUR PEOPLE, ALL IN ONE PLACE</div><h1>People directory<span>.</span></h1><p>Get to know the people behind the great work.</p></div><button className="button button-primary add-button" onClick={() => setModal({ employee: null })}><Plus size={17} /> Add employee</button></div>
        {storageError && <div className="storage-warning" role="alert">Changes could not be saved in this browser. Check your browser storage settings.</div>}
        <section className="stats" aria-label="Team summary"><div className="stat"><div className="stat-icon stat-icon-green"><UsersRound size={19} /></div><div><span>Total people</span><strong>{String(employees.length).padStart(2, '0')}</strong></div><ArrowUpRight className="stat-arrow" size={17} /></div><div className="stat"><div className="stat-icon stat-icon-peach"><BriefcaseBusiness size={19} /></div><div><span>Active employees</span><strong>{String(activeCount).padStart(2, '0')}</strong></div><span className="stat-tag"><span></span> Active</span></div><div className="stat"><div className="stat-icon stat-icon-lavender"><Building2 size={19} /></div><div><span>Departments</span><strong>{String(departmentCount).padStart(2, '0')}</strong></div><span className="stat-caption">Across your team</span></div></section>
        <section className="directory" aria-labelledby="directory-title"><div className="directory-heading"><div><div className="section-kicker">THE DIRECTORY <span></span> YOUR TEAM</div><h2 id="directory-title">All employees <span>{filtered.length}</span></h2><p>A little introduction to everyone on the team.</p></div><button className="button button-secondary export-button" onClick={exportCsv}><ArrowDownToLine size={16} /> Export CSV</button></div>
          <div className="toolbar"><div className="search-box"><Search size={18} /><input aria-label="Search employees" placeholder="Search by name, role, or email..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /><span className="search-hint">/</span></div><div className="filters"><label className="select-wrap"><SlidersHorizontal size={16} /><select aria-label="Filter by department" value={department} onChange={(event) => { setDepartment(event.target.value); setPage(1); }}><option>All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label><label className="select-wrap"><select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option>All employees</option><option>Active</option><option>On leave</option></select><ChevronDown size={14} /></label></div></div>
          <div className="table-scroll"><table><thead><tr><th><button className="sort-button" onClick={() => setSortAscending(!sortAscending)}>NAME <ArrowDownUp size={13} /></button></th><th>JOB TITLE</th><th>DEPARTMENT</th><th>STATUS</th><th>DATE JOINED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visible.map((employee) => <tr key={employee.id}><td><div className="person"><Avatar employee={employee} /><div><strong>{employee.name}</strong><span>{employee.email}</span></div></div></td><td className="role-cell">{employee.role}</td><td><span className={`department-badge department-${employee.department.toLowerCase()}`}>{employee.department}</span></td><td><span className={`status-badge ${employee.status === 'Active' ? 'status-active' : 'status-leave'}`}><span></span>{employee.status}</span></td><td className="date-cell">{new Date(`${employee.joined}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td><td className="action-cell"><button className="icon-button" aria-label={`Actions for ${employee.name}`} aria-expanded={openMenu === employee.id} onClick={() => setOpenMenu(openMenu === employee.id ? null : employee.id)}><MoreHorizontal size={19} /></button>{openMenu === employee.id && <div className="action-menu"><button onClick={() => { setModal({ employee }); setOpenMenu(null); }}>Edit employee</button><button className="delete-action" onClick={() => { if (window.confirm(`Remove ${employee.name} from the directory?`)) setEmployees(employees.filter((item) => item.id !== employee.id)); setOpenMenu(null); }}>Remove employee</button></div>}</td></tr>)}</tbody></table>{visible.length === 0 && <div className="empty-state"><UserRound size={24} /><strong>No employees found</strong><span>Try adjusting your search or filters.</span></div>}</div>
          <div className="pagination"><span>Showing <strong>{filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filtered.length)}</strong> of <strong>{filtered.length}</strong> people</span><div><button className="page-button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button><span className="page-number">{currentPage}</span><button className="page-button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} aria-label="Next page"><ChevronRight size={16} /></button></div></div>
        </section>
        <footer><span>Made for the people who make it happen <span className="footer-spark">✳</span></span><span>PEOPLE & CO. <span className="footer-divider">/</span> PEOPLE FIRST, ALWAYS.</span></footer>
      </div>
    </main>
    {modal && <EmployeeModal employee={modal.employee} onClose={() => setModal(null)} onSave={saveEmployee} />}
  </div>;
}

export default App;