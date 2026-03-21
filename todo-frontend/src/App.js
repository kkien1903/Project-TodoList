import { useState, useEffect } from "react";

const API = process.env.REACT_APP_API_URL || "https://project-todolist-production.up.railway.app";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoginView, setIsLoginView] = useState(true);

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Work");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterMonth, setFilterMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    if (token) loadTasks();
  }, [token]);

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // ================= HEADERS HELPER =================
  const authHeaders = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`
  };

  // ================= LOAD TASK =================
  const loadTasks = () => {
    fetch(`${API}/api/tasks`, { headers: { "Authorization": `Bearer ${token}` } })
      .then(res => {
        if (res.status === 401) {
          alert("Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại!");
          logout();
          return [];
        }
        return res.ok ? res.json() : [];
      })
      .then(data => setTasks(data))
      .catch(err => console.error("Error loading tasks:", err));
  };

  // ================= LOGIN =================
  const login = () => {
    fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    })
    .then(async res => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Login failed: ${res.status}`);
      }
      return res.json();
    })
    .then(data => {
      if (data?.token) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
      } else {
        alert("Login failed: No token returned");
      }
    })
    .catch(err => {
      console.error(err);
      alert(err.message);
    });
  };

  // ================= REGISTER =================
  const register = () => {
    fetch(`${API}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    })
    .then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Registration failed");
      }
      alert("Registration successful! Please login.");
      setIsLoginView(true);
      setPassword("");
    })
    .catch(err => alert(err.message));
  };

  // ================= SAVE (ADD/EDIT) =================
  const saveTask = () => {
    if (!title.trim()) {
      alert("Vui lòng nhập tên công việc!");
      return;
    }

    if (editingTaskId) {
      const existingTask = tasks.find(t => t.id === editingTaskId);
      fetch(`${API}/api/tasks/${editingTaskId}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ 
          title, category, deadline, description, completed: existingTask?.completed || false, pinned: existingTask?.pinned || false 
        })
      }).then(() => {
        cancelEdit();
        loadTasks();
      });
    } else {
      fetch(`${API}/api/tasks`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ 
          title, category, deadline, description, completed: false, pinned: false 
        })
      }).then(() => {
        cancelEdit();
        loadTasks();
      });
    }
  };

  const editTask = (task) => {
    setTitle(task.title || "");
    setCategory(task.category || "Work");
    setDeadline(task.deadline || "");
    setDescription(task.description || "");
    setEditingTaskId(task.id);
  };

  const cancelEdit = () => {
    setTitle("");
    setCategory("Work");
    setDeadline("");
    setDescription("");
    setEditingTaskId(null);
  };

  // ================= RENDER HELPERS =================
  const renderDeadline = (dl) => {
    if (!dl) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dlDate = new Date(dl);
    if (isNaN(dlDate.getTime())) return <span className="text-muted">⏳ {dl}</span>;
    const diffDays = Math.ceil((dlDate - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return <span className="text-danger fw-bold">🚨 Quá hạn: {dl}</span>;
    if (diffDays <= 2) return <span className="text-danger fw-bold">🔔 Sắp đến hạn: {dl}</span>;
    return <span className="text-success fw-medium">⏳ {dl}</span>;
  };

  const renderCategory = (cat) => {
    if (cat === "Work") return "🟢 Work";
    if (cat === "Study") return "🔵 Study";
    if (cat === "Personal") return "🟡 Personal";
    return cat ? `🏷️ ${cat}` : "";
  };

  // ================= DELETE =================
  const deleteTask = (id) => {
    fetch(`${API}/api/tasks/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` }
    }).then(loadTasks);
  };

  // ================= TOGGLE =================
  const toggleTask = (task) => {
    fetch(`${API}/api/tasks/${task.id}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        ...task,
        completed: !task.completed
      })
    }).then(loadTasks);
  };

  // ================= TOGGLE PIN =================
  const togglePin = (task) => {
    fetch(`${API}/api/tasks/${task.id}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        ...task,
        pinned: !task.pinned
      })
    }).then(loadTasks);
  };

  // ================= LOGOUT =================
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  // ================= UI LOGIN =================
  if (!token) {
    return (
      <div className={`d-flex align-items-center justify-content-center vh-100 ${theme === 'dark' ? 'bg-dark' : 'bg-light'}`}>
        <div className="position-absolute top-0 end-0 p-3">
          <button className={`btn btn-sm fw-bold ${theme === 'dark' ? 'btn-outline-light' : 'btn-outline-dark'}`} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </div>
        <div className={`card shadow-lg p-4 border-0 rounded-4 ${theme === 'dark' ? 'bg-secondary text-light' : ''}`} style={{ width: "100%", maxWidth: "420px" }}>
          <h3 className={`text-center mb-4 fw-bold ${theme === 'dark' ? 'text-info' : 'text-primary'}`}>
            {isLoginView ? "Welcome to Todo" : "Create an Account"}
          </h3>

          <div className="mb-3">
            <label className={`form-label fw-semibold ${theme === 'dark' ? 'text-light' : 'text-muted'}`}>Username</label>
            <input
              className={`form-control form-control-lg ${theme === 'dark' ? 'bg-dark text-light border-secondary' : 'bg-light'}`}
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="mb-4">
            <label className={`form-label fw-semibold ${theme === 'dark' ? 'text-light' : 'text-muted'}`}>Password</label>
            <input
              type="password"
              className={`form-control form-control-lg ${theme === 'dark' ? 'bg-dark text-light border-secondary' : 'bg-light'}`}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="d-grid gap-3">
            {isLoginView ? (
              <>
                <button className="btn btn-primary btn-lg fw-bold" onClick={login}>
                  Login
                </button>
                <div className="text-center mt-2">
                  <span className="text-muted">Don't have an account? </span>
                  <button className="btn btn-link p-0 text-decoration-none fw-bold" onClick={() => setIsLoginView(false)}>Register</button>
                </div>
              </>
            ) : (
              <>
                <button className="btn btn-success btn-lg fw-bold" onClick={register}>
                  Sign Up
                </button>
                <div className="text-center mt-2">
                  <span className="text-muted">Already have an account? </span>
                  <button className="btn btn-link p-0 text-decoration-none fw-bold" onClick={() => setIsLoginView(true)}>Login</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ================= UI MAIN & MONTH FILTER =================
  const monthlyTasks = filterMonth 
    ? tasks.filter(t => t.deadline && t.deadline.startsWith(filterMonth))
    : tasks;

  const filteredTasks = filterCategory === "All" 
    ? monthlyTasks 
    : monthlyTasks.filter(t => t.category === filterCategory);

  // Sắp xếp đưa các task được ghim (pinned) lên đầu
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return 0;
  });

  // ================= STATISTICS =================
  const totalTasks = monthlyTasks.length;
  const completedTasks = monthlyTasks.filter(t => t.completed).length;
  const completionPercentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className={`min-vh-100 py-5 ${theme === 'dark' ? 'bg-dark' : 'bg-light'}`}>
      <div className="container" style={{ maxWidth: "600px" }}>
        <div className={`card shadow-lg border-0 rounded-4 ${theme === 'dark' ? 'bg-secondary text-light' : ''}`}>
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center p-4" style={{ borderTopLeftRadius: "1rem", borderTopRightRadius: "1rem" }}>
          <h4 className="mb-0 fw-bold">My Tasks</h4>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-light btn-sm fw-bold" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <button className="btn btn-light btn-sm fw-bold text-primary" onClick={logout}>
              Logout
            </button>
          </div>
        </div>

        <div className={`card-body p-4 ${theme === 'dark' ? 'bg-dark' : 'bg-light'}`} style={{ borderBottomLeftRadius: "1rem", borderBottomRightRadius: "1rem" }}>
          
          {/* DASHBOARD THỐNG KÊ */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className={`fw-bold ${theme === 'dark' ? 'text-light' : 'text-secondary'}`}>
              📊 Thống kê tiến độ
            </span>
            <div className="d-flex gap-2">
              {filterMonth && (
                <button className={`btn btn-sm ${theme === 'dark' ? 'btn-outline-light' : 'btn-outline-secondary'}`} onClick={() => setFilterMonth("")}>
                  Tất cả
                </button>
              )}
              <input
                type="month"
                className={`form-control form-control-sm w-auto ${theme === 'dark' ? 'bg-dark text-light border-secondary' : ''}`}
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
              />
            </div>
          </div>

          <div className="row text-center mb-4">
            <div className="col-4">
              <h4 className="mb-0 fw-bold">{totalTasks}</h4>
              <small className={theme === 'dark' ? 'text-light opacity-75' : 'text-muted'}>Tổng số</small>
            </div>
            <div className="col-4">
              <h4 className="mb-0 fw-bold text-success">{completedTasks}</h4>
              <small className={theme === 'dark' ? 'text-light opacity-75' : 'text-muted'}>Hoàn thành</small>
            </div>
            <div className="col-4">
              <h4 className="mb-0 fw-bold text-primary">{completionPercentage}%</h4>
              <small className={theme === 'dark' ? 'text-light opacity-75' : 'text-muted'}>Tiến độ</small>
            </div>
            <div className="col-12 mt-3">
              <div className="progress" style={{ height: "8px", backgroundColor: theme === 'dark' ? '#495057' : '#e9ecef' }}>
                <div className="progress-bar bg-success" role="progressbar" style={{ width: `${completionPercentage}%`, transition: 'width 0.5s ease-in-out' }}></div>
              </div>
            </div>
          </div>

          <div className={`p-3 rounded-4 shadow-sm mb-4 ${theme === 'dark' ? 'bg-secondary text-light' : 'bg-white'}`}>
            <input
              className={`form-control mb-2 fw-medium ${theme === 'dark' ? 'bg-dark text-light border-secondary' : ''}`}
              placeholder="Tên công việc (*)..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="row mb-2">
              <div className="col-md-6 mb-2 mb-md-0">
                <select
                  className={`form-select ${theme === 'dark' ? 'bg-dark text-light border-secondary' : ''}`}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Work">🟢 Work</option>
                  <option value="Study">🔵 Study</option>
                  <option value="Personal">🟡 Personal</option>
                </select>
              </div>
              <div className="col-md-6">
                <input
                  type="date"
                  className={`form-control ${theme === 'dark' ? 'bg-dark text-light border-secondary' : ''}`}
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            </div>
            <textarea
              className={`form-control mb-3 ${theme === 'dark' ? 'bg-dark text-light border-secondary' : ''}`}
              placeholder="Mô tả chi tiết (nếu có)..."
              rows="2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
            <div className="d-flex gap-2">
              <button className="btn btn-primary flex-grow-1 fw-bold" onClick={saveTask}>
                {editingTaskId ? "Cập nhật công việc" : "Thêm công việc"}
              </button>
              {editingTaskId && (
                <button className="btn btn-secondary fw-bold px-4" onClick={cancelEdit}>
                  Hủy
                </button>
              )}
            </div>
          </div>

          <div className="mb-3 d-flex gap-2 overflow-auto pb-1">
            <button className={`btn btn-sm ${filterCategory === 'All' ? 'btn-primary' : (theme === 'dark' ? 'btn-outline-light' : 'btn-outline-primary')} rounded-pill px-3 fw-bold text-nowrap`} onClick={() => setFilterCategory('All')}>Tất cả</button>
            <button className={`btn btn-sm ${filterCategory === 'Work' ? 'btn-primary' : (theme === 'dark' ? 'btn-outline-light' : 'btn-outline-primary')} rounded-pill px-3 fw-bold text-nowrap`} onClick={() => setFilterCategory('Work')}>🟢 Work</button>
            <button className={`btn btn-sm ${filterCategory === 'Study' ? 'btn-primary' : (theme === 'dark' ? 'btn-outline-light' : 'btn-outline-primary')} rounded-pill px-3 fw-bold text-nowrap`} onClick={() => setFilterCategory('Study')}>🔵 Study</button>
            <button className={`btn btn-sm ${filterCategory === 'Personal' ? 'btn-primary' : (theme === 'dark' ? 'btn-outline-light' : 'btn-outline-primary')} rounded-pill px-3 fw-bold text-nowrap`} onClick={() => setFilterCategory('Personal')}>🟡 Personal</button>
          </div>

          <ul className="list-group list-group-flush rounded-3 shadow-sm">
            {sortedTasks.length === 0 ? (
              <li className={`list-group-item text-center py-4 ${theme === 'dark' ? 'bg-secondary text-light' : 'text-muted'}`}>
                Không có công việc nào trong danh mục này.
              </li>
            ) : (
              sortedTasks.map(task => (
                <li
                  key={task.id}
                  className={`list-group-item d-flex justify-content-between align-items-center py-3 border-bottom ${theme === 'dark' ? 'bg-secondary text-light border-dark' : ''} ${task.pinned ? (theme === 'dark' ? 'bg-opacity-25 bg-warning' : 'bg-warning bg-opacity-10') : ''}`}
                >
                  <div
                    onClick={() => toggleTask(task)}
                    className="d-flex align-items-start w-100"
                    style={{ cursor: "pointer" }}
                  >
                    <input
                      type="checkbox"
                      className={`form-check-input me-3 mt-1 ${theme === 'dark' ? 'bg-dark border-secondary' : ''}`}
                      style={{ transform: "scale(1.3)", cursor: "pointer" }}
                      checked={task.completed}
                      readOnly
                    />
                    <div className="flex-grow-1 me-2">
                      <div
                        className={task.completed ? (theme === 'dark' ? "text-light opacity-50 text-decoration-line-through" : "text-muted text-decoration-line-through") : "fw-medium"}
                        style={{ fontSize: "1.1rem", wordBreak: "break-word" }}
                      >
                        {task.pinned && <span className="me-2" title="Đã ghim">📌</span>}
                        {task.title}
                      </div>
                      {(task.category || task.deadline) && (
                        <div className="mt-1" style={{ fontSize: "0.85rem" }}>
                          {task.category && <span className="me-3">{renderCategory(task.category)}</span>}
                          {renderDeadline(task.deadline)}
                        </div>
                      )}
                      {task.description && (
                        <div className={`mt-1 ${theme === 'dark' ? 'text-light opacity-75' : 'text-secondary'}`} style={{ fontSize: "0.95rem", whiteSpace: "pre-wrap" }}>
                          {task.description}
                        </div>
                      )}
                      <div className="mt-2">
                        <span className={`badge rounded-pill ${task.completed ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {task.completed ? '✅ Đã hoàn thành' : '⏳ Chưa hoàn thành'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      className={`btn btn-sm rounded-pill px-3 ${task.pinned ? 'btn-warning' : (theme === 'dark' ? 'btn-outline-warning' : 'btn-outline-warning')}`}
                      onClick={() => togglePin(task)}
                    >
                      {task.pinned ? 'Bỏ ghim' : 'Ghim'}
                    </button>
                    <button
                      className={`btn btn-sm rounded-pill px-3 ${theme === 'dark' ? 'btn-outline-info' : 'btn-outline-primary'}`}
                      onClick={() => editTask(task)}
                    >
                      Sửa
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm rounded-pill px-3"
                      onClick={() => deleteTask(task.id)}
                    >
                      Xóa
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
    </div>
  );
}

export default App;