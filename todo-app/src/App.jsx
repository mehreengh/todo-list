import { useEffect, useMemo, useState } from 'react'
import './App.css'

const LOCAL_STORAGE_KEY = 'todo-app.todos.v1'

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `t_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function App() {
  const [todos, setTodos] = useState(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (!stored) return []
      const parsed = JSON.parse(stored)
      if (!Array.isArray(parsed)) return []
      return parsed
    } catch {
      return []
    }
  })
  const [newTodoText, setNewTodoText] = useState('')
  const [filter, setFilter] = useState('all') // 'all' | 'active' | 'completed'
  const [currentlyEditingTodoId, setCurrentlyEditingTodoId] = useState(null)
  const [editText, setEditText] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(todos))
    } catch {
      // ignore
    }
  }, [todos])

  const activeCount = useMemo(() => todos.filter((t) => !t.completed).length, [todos])
  const completedCount = useMemo(() => todos.filter((t) => t.completed).length, [todos])

  const filteredTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed)
    if (filter === 'completed') return todos.filter((t) => t.completed)
    return todos
  }, [todos, filter])

  function handleAddTodo(event) {
    event?.preventDefault?.()
    const text = newTodoText.trim()
    if (text.length === 0) return
    const newTodo = {
      id: generateId(),
      text,
      completed: false,
      createdAt: Date.now(),
    }
    setTodos((previous) => [newTodo, ...previous])
    setNewTodoText('')
  }

  function handleToggleTodo(todoId) {
    setTodos((previous) =>
      previous.map((todo) =>
        todo.id === todoId ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  function handleDeleteTodo(todoId) {
    setTodos((previous) => previous.filter((todo) => todo.id !== todoId))
    if (currentlyEditingTodoId === todoId) {
      setCurrentlyEditingTodoId(null)
      setEditText('')
    }
  }

  function handleStartEditing(todoId, currentText) {
    setCurrentlyEditingTodoId(todoId)
    setEditText(currentText)
  }

  function handleSaveEdit(todoId) {
    const text = editText.trim()
    if (text.length === 0) {
      // Empty edit deletes the todo
      handleDeleteTodo(todoId)
      return
    }
    setTodos((previous) =>
      previous.map((todo) => (todo.id === todoId ? { ...todo, text } : todo)),
    )
    setCurrentlyEditingTodoId(null)
    setEditText('')
  }

  function handleCancelEdit() {
    setCurrentlyEditingTodoId(null)
    setEditText('')
  }

  function handleClearCompleted() {
    setTodos((previous) => previous.filter((todo) => !todo.completed))
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">React To‑Do</h1>
        <p className="app-subtitle">Simple • Fast • Persistent</p>
      </header>

      <form className="todo-form" onSubmit={handleAddTodo}>
        <input
          className="todo-input"
          type="text"
          placeholder="What needs to be done?"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          aria-label="New todo"
        />
        <button className="add-button" type="submit" disabled={newTodoText.trim().length === 0}>
          Add
        </button>
      </form>

      <div className="toolbar">
        <div className="filters" role="tablist" aria-label="Filters">
          <button
            type="button"
            className={`filter-button ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
            aria-selected={filter === 'all'}
          >
            All
          </button>
          <button
            type="button"
            className={`filter-button ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
            aria-selected={filter === 'active'}
          >
            Active
          </button>
          <button
            type="button"
            className={`filter-button ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
            aria-selected={filter === 'completed'}
          >
            Completed
          </button>
        </div>

        <div className="stats">
          <span className="badge" title="Items left">
            {activeCount} left
          </span>
          {completedCount > 0 && (
            <button type="button" className="clear-button" onClick={handleClearCompleted}>
              Clear completed ({completedCount})
            </button>
          )}
        </div>
      </div>

      <ul className="todo-list">
        {filteredTodos.length === 0 && (
          <li className="empty">No to‑dos {todos.length > 0 ? 'match this filter' : 'yet'}</li>
        )}
        {filteredTodos.map((todo) => {
          const isEditing = currentlyEditingTodoId === todo.id
          return (
            <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              <label className="todo-main">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggleTodo(todo.id)}
                  aria-label={todo.completed ? 'Mark as active' : 'Mark as completed'}
                />
                {!isEditing ? (
                  <span className={`todo-text ${todo.completed ? 'completed' : ''}`}>{todo.text}</span>
                ) : (
                  <input
                    className="edit-input"
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit(todo.id)
                      if (e.key === 'Escape') handleCancelEdit()
                    }}
                    autoFocus
                  />
                )}
              </label>

              <div className="actions">
                {!isEditing ? (
                  <>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => handleStartEditing(todo.id, todo.text)}
                    >
                      Edit
                    </button>
                    <button type="button" className="danger" onClick={() => handleDeleteTodo(todo.id)}>
                      Delete
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="primary" onClick={() => handleSaveEdit(todo.id)}>
                      Save
                    </button>
                    <button type="button" className="secondary" onClick={handleCancelEdit}>
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default App
