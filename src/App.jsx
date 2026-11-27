import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import './App.css'

async function fetchStudents() {
  return supabase.from('students').select().order('id')
}

export default function App() {
  const [students, setStudents] = useState([])
  const [name, setName] = useState('')
  const [course, setCourse] = useState('')
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')

  async function loadStudents() {
    const { data, error } = await fetchStudents()
    if (error) setError(error.message)
    else setStudents(data)
  }

  useEffect(() => {
    let ignore = false
    async function initStudents() {
      const { data, error } = await fetchStudents()
      if (ignore) return
      if (error) setError(error.message)
      else setStudents(data)
    }

    initStudents()
    return () => {
      ignore = true
    }
  }, [])

  function resetForm() {
    setName('')
    setCourse('')
    setEditId(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const student = { name: name.trim(), course: course.trim() }
    if (!student.name || !student.course) return

    const { error } = editId
      ? await supabase.from('students').update(student).eq('id', editId)
      : await supabase.from('students').insert(student)

    if (error) return setError(error.message)
    resetForm()
    loadStudents()
  }

  function startEdit(student) {
    setEditId(student.id)
    setName(student.name)
    setCourse(student.course)
  }

  async function deleteStudent(id) {
    if (!window.confirm('Azhikkavaa?')) return
    const { error } = await supabase.from('students').delete().eq('id', id)
    if (error) return setError(error.message)
    if (id === editId) resetForm()
    loadStudents()
  }

  return (
    <div className="page">
      <div className="card">
        <h1>🎓 Student Manager</h1>
        {error && <p className="error" role="alert">{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            placeholder="Course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            required
          />
          <button className="primary">{editId ? 'Update' : 'Add'}</button>
          {editId && <button type="button" onClick={resetForm}>Cancel</button>}
        </form>

        <table>
          <thead>
            <tr><th>Name</th><th>Course</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>{student.name}</td>
                <td>{student.course}</td>
                <td>
                  <button className="edit" onClick={() => startEdit(student)}>Edit</button>
                  <button className="delete" onClick={() => deleteStudent(student.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {students.length === 0 && <p className="empty">There are no students yet.</p>}
      </div>
    </div>
  )
}
