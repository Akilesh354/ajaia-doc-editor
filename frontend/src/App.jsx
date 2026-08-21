import { useEffect, useRef, useState } from "react"

const API = "https://ajaia-doc-editor-9oop.onrender.com"
const OWNER_ID = 1

function App() {
  const [documents, setDocuments] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [message, setMessage] = useState("")
  const editorRef = useRef(null)

  async function loadDocuments() {
    const response = await fetch(`${API}/documents/?owner_id=${OWNER_ID}`)
    const data = await response.json()
    setDocuments(data)
  }

  async function openDocument(id) {
    const response = await fetch(`${API}/documents/${id}`)
    const data = await response.json()

    setSelectedId(data.id)
    setTitle(data.title)
    setContent(data.content || "")
    setMessage("")

    setTimeout(() => {
      if (editorRef.current) {
        editorRef.current.innerHTML = data.content || ""
      }
    }, 0)
  }

  async function createDocument() {
    const name = prompt("Document title:")

    if (!name?.trim()) return

    const response = await fetch(
      `${API}/documents/?title=${encodeURIComponent(name)}&owner_id=${OWNER_ID}`,
      { method: "POST" }
    )

    if (response.ok) {
      const document = await response.json()
      await loadDocuments()
      await openDocument(document.id)
    }
  }

  async function saveDocument() {
    if (!selectedId) return

    const response = await fetch(
      `${API}/documents/${selectedId}?title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}`,
      {
        method: "PUT",
      }
    )

    if (response.ok) {
      setMessage("Saved ✓")
      await loadDocuments()
    } else {
      setMessage("Save failed")
    }
  }

  function format(command, value = null) {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
    setContent(editorRef.current?.innerHTML || "")
  }

  function handleEditorInput() {
    setContent(editorRef.current?.innerHTML || "")
  }

  useEffect(() => {
    loadDocuments()
  }, [])

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "Arial, sans-serif",
        background: "#fff",
      }}
    >
      <aside
        style={{
          width: "260px",
          padding: "25px",
          borderRight: "1px solid #ddd",
          background: "#f7f7f7",
        }}
      >
        <h1>Ajaia Docs</h1>

        <button onClick={createDocument}>
          + New Document
        </button>

        <h3>My Documents</h3>

        {documents.map((document) => (
          <div
            key={document.id}
            onClick={() => openDocument(document.id)}
            style={{
              padding: "12px",
              marginBottom: "6px",
              cursor: "pointer",
              background:
                selectedId === document.id ? "#e5e7eb" : "white",
              borderRadius: "6px",
            }}
          >
            {document.title}
          </div>
        ))}
      </aside>

      <main style={{ flex: 1, padding: "40px" }}>
        {!selectedId ? (
          <>
            <h2>Welcome to Ajaia Docs</h2>
            <p>Select a document or create a new one.</p>
          </>
        ) : (
          <>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{
                fontSize: "28px",
                fontWeight: "bold",
                border: "none",
                outline: "none",
                width: "100%",
                marginBottom: "20px",
              }}
            />

            <div
              style={{
                display: "flex",
                gap: "8px",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "8px 8px 0 0",
                background: "#f8f8f8",
              }}
            >
              <button onClick={() => format("bold")}>
                <b>B</b>
              </button>

              <button onClick={() => format("italic")}>
                <i>I</i>
              </button>

              <button onClick={() => format("underline")}>
                <u>U</u>
              </button>

              <button onClick={() => format("formatBlock", "h2")}>
                Heading
              </button>

              <button onClick={() => format("insertUnorderedList")}>
                • List
              </button>

              <button onClick={() => format("insertOrderedList")}>
                1. List
              </button>

              <button onClick={saveDocument}>
                Save
              </button>
              <button
  onClick={async () => {
    const userId = prompt("Enter user ID to share with:")

    if (!userId) return

    const response = await fetch(
      `${API}/sharing/${selectedId}?owner_id=${OWNER_ID}&user_id=${userId}&permission=viewer`,
      {
        method: "POST",
      }
    )

    if (response.ok) {
      setMessage("Document shared ✓")
    } else {
      const error = await response.json()
      setMessage(error.detail || "Sharing failed")
    }
  }}
>
  Share
</button>
              <input
  type="file"
  accept=".txt,.md"
  onChange={async (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch(
      `${API}/upload/?owner_id=${OWNER_ID}`,
      {
        method: "POST",
        body: formData,
      }
    )

    if (response.ok) {
      const data = await response.json()

      await loadDocuments()
      await openDocument(data.document.id)

      setMessage("File imported ✓")
    } else {
      const error = await response.json()
      setMessage(error.detail || "Upload failed")
    }

    e.target.value = ""
  }}
/>

              <span style={{ marginLeft: "10px" }}>
                {message}
              </span>
            </div>

            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={handleEditorInput}
              style={{
                minHeight: "500px",
                padding: "20px",
                border: "1px solid #ddd",
                borderTop: "none",
                borderRadius: "0 0 8px 8px",
                outline: "none",
                fontSize: "16px",
                lineHeight: "1.6",
              }}
            />
          </>
        )}
      </main>
    </div>
  )
}

export default App