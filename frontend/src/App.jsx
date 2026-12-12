import { useState,useEffect } from 'react';
import './App.css';
function App() {
  const [tasks, setTasks] = useState([]);
  const [showForm,setShowForm] = useState(false);
  const [title,setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Low');
  useEffect(() => {
    fetch('https://studyflow-production-4f13ec0d.up.railway.app/tasks')
    .then(res => res.json())
    .then(data => setTasks(data))
    .catch(err => console.log(err));
    }, []);
  async function addTask() {
    if (title.trim() === '') {
      alert('Please enter a task title');
      return;
    }

    const newTask = {
      title: title,
      subject: subject,
      dueDate: dueDate,
      priority: priority,
      completed: false
    };

    const res = await fetch('https://studyflow-production-4f13ec0d.up.railway.app/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(newTask)
  });

  if (!res.ok) {
    alert('Error adding task');
    return;
  }

  const data = await res.json();

  setTasks([...tasks, { ...newTask, id: data.id}]);

  setTitle('');
  setSubject('');
  setDueDate('');
  setPriority('Low');
  setShowForm(false);
  }
async function completedTask(id) {
  const task = tasks.find(task => task.id === id);

  const res = await fetch('https://studyflow-production-4f13ec0d.up.railway.app/tasks/' + id, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      completed: !task.completed
    })
  });

  if (!res.ok) {
    alert('Error updating task');
    return;
  }
  setTasks(tasks.map(task =>
    task.id === id
    ? { ...task, completed: !task.completed }
      : task
  ));
}
async function deleteTask(id) {
  const res = await fetch('https://studyflow-production-4f13ec0d.up.railway.app/tasks/' + id, {
    method: 'DELETE'
  });

  if (!res.ok) {
    alert('Error deleting task');
    return;
  }

  setTasks(tasks.filter(task => task.id !== id));
}
  const stats = [
    { title: 'Total Tasks', value: tasks.length, icon: 'clipboard-check', color: 'primary' },
    { title: 'Pending', value: tasks.filter(task => !task.completed).length, icon: 'clock', color: 'warning' },
    { title: 'Completed', value: tasks.filter(task => task.completed).length, icon: 'check-circle', color: 'success' },
    { title: 'Overdue', value: tasks.filter(task => !task.completed && task.dueDate && new Date(task.dueDate + 'T23:59:59') < new Date()).length, icon: 'calendar-x', color: 'danger' }
  ];

  return (
    <div className="app">
      <nav className="navbar bg-white border-bottom px-4 py-3">
        <span className="navbar-brand fw-bold text-primary">
          <i className="bi bi-mortarboard-fill me-2"></i>
          StudyFlow 
        </span>
        <span className="text-secondary">Student Workspace</span>
      </nav>

      <main className="container py-5">
        <h2 className="fw-bold">My Dashboard</h2>
        <p className="text-secondary">
          Stay organized. Stay ahead
        </p>

        <div className="row g-3 my-4">
          {stats.map(stat => (
            <div className="col-6 col-lg-3" key={stat.title}>
              <div className="card border-0 shadow-sm p-4 h-100">
                <i className={"bi bi-" + stat.icon + " fs-3 text-" + stat.color}></i>
                <p className="text-secondary mt-3 mb-1">{stat.title}</p>
                <h2 className="fw-bold">{stat.value}</h2>
              </div>
            </div>
          ))}
        </div>

        <div className="card border-0 shadow-sm p-4">
          <div className="d-flex justify-content-between align-items-center">
            <h4 className='fw-bold mb-0'>My Tasks</h4>
            <button className='btn btn-primary' onClick={() => setShowForm(true)}>
              <i className='bi bi-plus-lg me-2'></i>
              Add Task
            </button>
         </div>
{showForm && (
  <div className="border rounded p-4 mt-4">
    <h5>Add New Task</h5>

    <div className="mb-3">
      <label className="form-label">Task Title</label>
      <input
        type="text"
        className="form-control"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
    </div>

    <div className="mb-3">
      <label className="form-label">Subject</label>
      <input
        type="text"
        className="form-control"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />
    </div>
    <div className="mb-3">
      <label className="form-label">Due Date</label>
      <input
        type="date"
        className="form-control"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />
    </div>

    <div className="mb-3">
      <label className="form-label">Priority</label>
      <select 
        className="form-select"
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
      >
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>
    </div>

    <button className="btn btn-primary me-2" onClick={addTask}>
      Save Task
    </button>
    <button className="btn btn-secondary"
     onClick={() => setShowForm(false)}>
      Cancel
    </button>
  </div>  
)}
      {tasks.length === 0 ? (
         <div className='text-center py-5 text-secondary'>
          <i className='bi bi-clipboard fs-1'></i>
          <h5 className='mt-3'>No tasks yet</h5>
          <p>Your assignments will appear here.</p>
         </div>
      ) : (
        <div className="mt-4">
          {tasks.map(task => (
            <div className="border rounded p-3 mb-3" key={task.id}>
              <h5>{task.title}</h5>
              <p>Subject: {task.subject}</p>
              <p>Due Date: {task.dueDate}</p>
              <p>Priority: {task.priority}</p>
              <button
              className="btn btn-success btn-sm me-2"
              onClick={() => completedTask(task.id)}
              >
                {task.completed ? 'Mark Pending' : 'Complete'}
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>
            </div>
          ))}
        </div>
      )}
      </div>
        <footer className='text-center text-secondary mt-5'>
          StudyFlow - Student Task Management System
        </footer>
      </main>
    </div>
  );
}

export default App;
    