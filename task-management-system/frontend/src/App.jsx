import { useEffect, useState } from "react";
import API from "./api/api";
import "./App.css";

function App() {
  const [isLogin, setIsLogin] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [tasks, setTasks] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Pending");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const [editingTaskId, setEditingTaskId] = useState(null);

  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // =========================
  // FETCH TASKS
  // =========================

  const fetchTasks = async () => {
    try {
      const response = await API.get("/tasks", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      setTasks(response.data.tasks || []);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    }
  };

  // =========================
  // LOGIN / REGISTER
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      if (isLogin) {
        const response = await API.post("/auth/login", {
          email,
          password,
        });

        localStorage.setItem("token", response.data.token);
        localStorage.setItem(
          "user",
          JSON.stringify(response.data.user)
        );

        window.location.reload();
      } else {
        const response = await API.post("/auth/register", {
          name,
          email,
          password,
        });

        setMessage(response.data.message);

        setName("");
        setEmail("");
        setPassword("");
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Something went wrong"
      );
    }
  };

  // =========================
  // CREATE / UPDATE TASK
  // =========================

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const taskData = {
      title,
      description,
      status,
      priority,
      dueDate,
    };

    try {
      if (editingTaskId) {
        const response = await API.put(
          `/tasks/${editingTaskId}`,
          taskData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        setMessage(
          response.data.message ||
            "Task updated successfully"
        );
      } else {
        const response = await API.post(
          "/tasks",
          taskData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        setMessage(
          response.data.message ||
            "Task created successfully"
        );
      }

      resetTaskForm();
      fetchTasks();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Failed to save task"
      );
    }
  };

  // =========================
  // EDIT TASK
  // =========================

  const handleEditTask = (task) => {
    setEditingTaskId(task._id);

    setTitle(task.title || "");
    setDescription(task.description || "");
    setStatus(task.status || "Pending");
    setPriority(task.priority || "Medium");

    if (task.dueDate) {
      setDueDate(
        new Date(task.dueDate)
          .toISOString()
          .split("T")[0]
      );
    } else {
      setDueDate("");
    }

    setMessage("");

    window.scrollTo({
      top: 350,
      behavior: "smooth",
    });
  };

  // =========================
  // CANCEL EDIT
  // =========================

  const cancelEdit = () => {
    resetTaskForm();
    setMessage("");
  };

  // =========================
  // RESET FORM
  // =========================

  const resetTaskForm = () => {
    setTitle("");
    setDescription("");
    setStatus("Pending");
    setPriority("Medium");
    setDueDate("");
    setEditingTaskId(null);
  };

  // =========================
  // DELETE TASK
  // =========================

  const handleDeleteTask = async (taskId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await API.delete(
        `/tasks/${taskId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setMessage(
        response.data.message ||
          "Task deleted successfully"
      );

      fetchTasks();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Failed to delete task"
      );
    }
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.reload();
  };

  // =========================
  // LOAD TASKS
  // =========================

  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, []);

  // =========================
 // SEARCH + FILTER

// =========================

const filteredTasks = tasks.filter((task) => {

  const matchesFilter =
    filter === "All" ||
    task.status === filter;

  const matchesSearch =
    task.title
      ?.toLowerCase()
      .includes(search.toLowerCase()) ||

    task.description
      ?.toLowerCase()
      .includes(search.toLowerCase());

  return matchesFilter && matchesSearch;

});

// =========================
  // STATISTICS
  // =========================

  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const progressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  // =========================
  // LOGIN / REGISTER
  // =========================

  if (!token) {
    return (
      <div className="app">

        <div className="register-box">

          <div className="brand-icon">
            ✓
          </div>

          <h1>TaskFlow</h1>

          <p className="auth-subtitle">
            Manage your tasks efficiently
          </p>

          <h2>
            {isLogin
              ? "Welcome Back"
              : "Create Account"}
          </h2>

          <form onSubmit={handleSubmit}>

            {!isLogin && (
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                required
              />
            )}

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />

            <button type="submit">
              {isLogin
                ? "Login"
                : "Create Account"}
            </button>

          </form>

          {message && (
            <p className="message">
              {message}
            </p>
          )}

          <button
            className="switch-button"
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
            }}
          >
            {isLogin
              ? "Don't have an account? Register"
              : "Already have an account? Login"}
          </button>

        </div>

      </div>
    );
  }

  // =========================
  // DASHBOARD
  // =========================

  return (
    <div className="dashboard">

      <header className="dashboard-header">

        <div className="brand">

          <div className="brand-icon small">
            ✓
          </div>

          <div>
            <h1>TaskFlow</h1>
            <p>Task Management System</p>
          </div>

        </div>

        <div className="user-area">

          <div className="user-info">
            <strong>
              {user?.name}
            </strong>

            <span>
              {user?.email}
            </span>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </header>

      <main className="dashboard-content">

        {/* WELCOME */}

        <section className="welcome">

          <h2>
            Welcome back, {user?.name} 👋
          </h2>

          <p>
            Here's what's happening with your
            tasks today.
          </p>

        </section>

        {/* STATS */}

        <section className="stats-grid">

          <div className="stat-card">

            <div className="stat-icon total">
              T
            </div>

            <div>
              <span>Total Tasks</span>
              <strong>{totalTasks}</strong>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon pending">
              P
            </div>

            <div>
              <span>Pending</span>
              <strong>{pendingTasks}</strong>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon progress">
              I
            </div>

            <div>
              <span>In Progress</span>
              <strong>{progressTasks}</strong>
            </div>

          </div>

          <div className="stat-card">

            <div className="stat-icon completed">
              ✓
            </div>

            <div>
              <span>Completed</span>
              <strong>{completedTasks}</strong>
            </div>

          </div>

        </section>

        {/* CREATE / EDIT TASK */}

        <section className="create-task">

          <div className="section-heading">

            <h2>
              {editingTaskId
                ? "Edit Task"
                : "Create New Task"}
            </h2>

            <p>
              {editingTaskId
                ? "Update your task details"
                : "Add a new task to your workspace"}
            </p>

          </div>

          <form onSubmit={handleTaskSubmit}>

            <div className="form-group full">

              <label>Task Title</label>

              <input
                type="text"
                placeholder="Enter task title"
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                required
              />

            </div>

            <div className="form-group full">

              <label>Description</label>

              <textarea
                placeholder="Describe your task..."
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
              />

            </div>

            <div className="form-group">

              <label>Status</label>

              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value)
                }
              >

                <option value="Pending">
                  Pending
                </option>

                <option value="In Progress">
                  In Progress
                </option>

                <option value="Completed">
                  Completed
                </option>

              </select>

            </div>

            <div className="form-group">

              <label>Priority</label>

              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value)
                }
              >

                <option value="Low">
                  Low
                </option>

                <option value="Medium">
                  Medium
                </option>

                <option value="High">
                  High
                </option>

              </select>

            </div>

            <div className="form-group">

              <label>Due Date</label>

              <input
                type="date"
                value={dueDate}
                onChange={(e) =>
                  setDueDate(e.target.value)
                }
              />

            </div>

            <div className="form-actions">

              {editingTaskId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                className="create-button"
              >
                {editingTaskId
                  ? "Update Task"
                  : "+ Create Task"}
              </button>

            </div>

          </form>

          {message && (
            <p className="message">
              {message}
            </p>
          )}

        </section>

        {/* TASKS */}

        <section className="task-section">

          <div className="tasks-header">

            <div>
              <h2>Your Tasks</h2>

              <p>
                {filteredTasks.length} task
                {filteredTasks.length !== 1
                  ? "s"
                  : ""}{" "}
                shown
              </p>
            </div>

            <div className="filters">

              {[
                "All",
                "Pending",
                "In Progress",
                "Completed",
              ].map((item) => (

                <button
                  key={item}
                  className={
                    filter === item
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setFilter(item)
                  }
                >
                  {item}
                </button>

              ))}

            </div>

          </div>

          {filteredTasks.length === 0 ? (

            <div className="empty-state">

              <div className="empty-icon">
                ✓
              </div>

              <h3>No tasks found</h3>

              <p>
                Create your first task above
                to get started.
              </p>

            </div>

          ) : (

            <div className="task-list">

              {filteredTasks.map((task) => (

                <div
                  className="task-card"
                  key={task._id}
                >

                  <div className="task-card-top">

                    <span
                      className={`priority ${task.priority
                        ?.toLowerCase()}`}
                    >
                      {task.priority}
                    </span>

                    <span
                      className={`status ${task.status
                        ?.toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {task.status}
                    </span>

                  </div>

                  <h3>
                    {task.title}
                  </h3>

                  <p className="task-description">
                    {task.description ||
                      "No description provided."}
                  </p>

                  {task.dueDate && (
                    <div className="due-date">
                      Due:{" "}
                      {new Date(
                        task.dueDate
                      ).toLocaleDateString()}
                    </div>
                  )}

                  <div className="task-actions">

                    <button
                      className="edit-button"
                      onClick={() =>
                        handleEditTask(task)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() =>
                        handleDeleteTask(
                          task._id
                        )
                      }
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default App;