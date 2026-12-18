
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import {
  getTasks,
  addTask,
  updateTask,
  deleteTask,
} from "./services/api";
import {
  LayoutDashboard,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  Clock,
  ListTodo,
  X,
} from "lucide-react";
import "./App.css";

function App() {
  const navigate = useNavigate();

const user = JSON.parse(localStorage.getItem("user") || "{}");

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  navigate("/login", { replace: true });
};
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");

  const emptyForm = {
    title: "",
    description: "",
    dueDate: "",
    priority: "Medium",
  };

  const [form, setForm] = useState(emptyForm);

  // Load tasks from MongoDB through the API
  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await getTasks();
      setTasks(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load tasks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Add or edit task
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateTask(editingId, form);
      } else {
        await addTask(form);
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      await loadTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save task."
      );
    }
  };

  // Open edit form
  const handleEdit = (task) => {
    setEditingId(task._id);

    setForm({
      title: task.title,
      description: task.description || "",
      dueDate: task.dueDate.slice(0, 10),
      priority: task.priority,
    });

    setShowForm(true);
  };

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await deleteTask(id);
      await loadTasks();
    } catch (err) {
      setError("Unable to delete task.");
    }
  };

  // Mark task completed or pending
  const toggleStatus = async (task) => {
    try {
      await updateTask(task._id, {
        status:
          task.status === "Completed" ? "Pending" : "Completed",
      });

      await loadTasks();
    } catch (err) {
      setError("Unable to update task status.");
    }
  };

  const filteredTasks =
    filter === "All"
      ? tasks
      : tasks.filter((task) => task.status === filter);

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pending = tasks.length - completed;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ListTodo size={25} />
          </div>
          <h2>TaskFlow</h2>
        </div>

        <div className="nav-label">MENU</div>

        <div className="nav-item active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div className="sidebar-note">
          <h4>Stay organized!</h4>
          <p>Plan your work and complete your goals one task at a time.</p>
        </div>
      </aside>

      <main className="main-content">
<header className="topbar">
  <div>
    <p className="welcome">MY WORKSPACE</p>
    <h1>Task Dashboard</h1>
    <p>Welcome, {user.name || "User"}!</p>
  </div>

  <div className="header-actions">
    <button
      className="primary-btn"
      onClick={() => {
        setEditingId(null);
        setForm(emptyForm);
        setShowForm(true);
      }}
    >
      <Plus size={19} />
      Add New Task
    </button>

    <button className="logout-btn" onClick={handleLogout}>
      <LogOut size={18} />
      Logout
    </button>
  </div>
</header>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <ListTodo size={23} />
            </div>
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock size={23} />
            </div>
            <p>Pending Tasks</p>
            <h2>{pending}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 size={23} />
            </div>
            <p>Completed Tasks</p>
            <h2>{completed}</h2>
          </div>
        </section>

        <section className="task-section">
          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Manage your daily activities</p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Tasks</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {loading ? (
            <p className="empty-state">Loading tasks...</p>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <ListTodo size={42} />
              <h3>No tasks found</h3>
              <p>Add a new task to get started!</p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <div className="task-card" key={task._id}>
                  <div className="task-info">
                    <div className="task-title-row">
                      <h3
                        className={
                          task.status === "Completed"
                            ? "completed-title"
                            : ""
                        }
                      >
                        {task.title}
                      </h3>

                      <span
                        className={`priority ${task.priority.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    <p>{task.description || "No description"}</p>

                    <div className="task-meta">
                      <span>
                        <Clock size={15} />
                        Due: {formatDate(task.dueDate)}
                      </span>

                      <span
                        className={`status ${
                          task.status === "Completed"
                            ? "done"
                            : "waiting"
                        }`}
                      >
                        {task.status}
                      </span>
                    </div>
                  </div>

                  <div className="task-actions">
                    <button
                      title="Mark complete or pending"
                      onClick={() => toggleStatus(task)}
                    >
                      <CheckCircle2 size={18} />
                    </button>

                    <button
                      title="Edit task"
                      onClick={() => handleEdit(task)}
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      title="Delete task"
                      className="delete-btn"
                      onClick={() => handleDelete(task._id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {showForm && (
          <div className="modal-overlay">
            <form className="task-form" onSubmit={handleSubmit}>
              <div className="form-heading">
                <h2>{editingId ? "Edit Task" : "Add New Task"}</h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  <X />
                </button>
              </div>

              <label>Task Title *</label>
              <input
                type="text"
                placeholder="Enter task title"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                required
                maxLength={100}
              />

              <label>Description</label>
              <textarea
                placeholder="Enter task description"
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
                maxLength={500}
              />

              <label>Due Date *</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm({ ...form, dueDate: e.target.value })
                }
                required
              />

              <label>Priority</label>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value })
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <div className="form-buttons">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-btn">
                  {editingId ? "Update Task" : "Save Task"}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
