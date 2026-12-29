import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://enterprise-knowledge-assistant-1-nou8.onrender.com";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  const [documents, setDocuments] = useState([]);

  // Load chat history
  const loadHistory = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/chat/history`
      );

      if (!response.ok) throw new Error("History loading failed");

      const data = await response.json();

      const previousMessages = [...data].reverse().flatMap((item) => [
        {
          role: "user",
          text: item.question
        },
        {
          role: "assistant",
          text: item.answer,
          sources: item.sources || []
        }
      ]);

      setMessages(previousMessages);

    } catch (error) {
      console.log(error);
    }
  };

  // Load uploaded documents
  const loadDocuments = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/documents/list`
      );

      if (!response.ok) throw new Error("Document loading failed");

      const data = await response.json();

      setDocuments(data);

    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadHistory();
    loadDocuments();
  }, []);

  // Upload document
  const uploadDocument = async () => {
    if (!selectedFile) {
      setUploadMessage("Please select a document first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setUploading(true);
    setUploadMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/documents/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setUploadMessage(
        `${data.filename} uploaded successfully!`
      );

      setSelectedFile(null);

      await loadDocuments();

    } catch (error) {
      setUploadMessage(error.message);

    } finally {
      setUploading(false);
    }
  };

  // Ask AI question
  const sendMessage = async () => {
    if (!question.trim() || loading) return;

    const userQuestion = question;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: userQuestion
      }
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/chat/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            question: userQuestion
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
          sources: data.sources || []
        }
      ]);

    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Unable to connect to the server. Please try again."
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  const totalChunks = documents.reduce(
    (total, doc) => total + (doc.total_chunks || 0),
    0
  );

  // Sidebar navigation
  const navigation = [
    { name: "Dashboard", icon: "▦" },
    { name: "Documents", icon: "▤" },
    { name: "AI Assistant", icon: "✦" }
  ];

  return (
    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>KnowFlow</h2>
            <span>Enterprise AI</span>
          </div>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="online-status">
            <span className="status-dot"></span>
            AI System Active
          </div>
          <p>Enterprise Knowledge Assistant</p>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / {activePage}</p>
            <h2>{activePage}</h2>
          </div>

          <div className="topbar-right">
            <span className="system-badge">
              ● System Online
            </span>
            <div className="profile-icon">AI</div>
          </div>
        </header>

        {/* DASHBOARD PAGE */}

        {activePage === "Dashboard" && (

          <section className="page-content">

            <div className="welcome-banner">
              <div>
                <span className="welcome-tag">YOUR AI WORKSPACE</span>
                <h1>Welcome to KnowFlow</h1>
                <p>
                  Manage your knowledge base and get intelligent
                  answers from your company documents.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setActivePage("AI Assistant")}
                >
                  Start Asking Questions →
                </button>
              </div>

              <div className="welcome-art">✦</div>
            </div>

            <div className="section-heading">
              <div>
                <h3>Workspace Overview</h3>
                <p>Your knowledge base at a glance.</p>
              </div>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <div className="stat-icon purple">▤</div>
                <p>Total Documents</p>
                <h2>{documents.length}</h2>
                <span>Uploaded files</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">▦</div>
                <p>Total Text Chunks</p>
                <h2>{totalChunks}</h2>
                <span>Processed content</span>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">✦</div>
                <p>Conversations</p>
                <h2>{messages.filter(
                  (message) => message.role === "user"
                ).length}</h2>
                <span>Questions and queries</span>
              </div>

            </div>

            <div className="section-heading">
              <div>
                <h3>Recent Documents</h3>
                <p>Your latest uploaded files.</p>
              </div>

              <button
                className="text-button"
                onClick={() => setActivePage("Documents")}
              >
                View All →
              </button>
            </div>

            <div className="document-grid">

              {documents.slice(0, 3).map((doc) => (

                <div className="document-card" key={doc._id}>

                  <div className="file-icon">
                    {doc.filename.toLowerCase().endsWith(".pdf")
                      ? "PDF"
                      : "DOC"}
                  </div>

                  <div className="document-info">
                    <strong>{doc.filename}</strong>
                    <p>{doc.total_chunks} text chunks</p>
                    <span>
                      {new Date(doc.uploaded_at).toLocaleDateString()}
                    </span>
                  </div>

                </div>

              ))}

              {documents.length === 0 && (
                <p>No documents uploaded yet.</p>
              )}

            </div>

          </section>

        )}

        {/* DOCUMENTS PAGE */}

        {activePage === "Documents" && (

          <section className="page-content">

            <div className="section-heading">
              <div>
                <h3>Document Management</h3>
                <p>Upload and manage your knowledge base.</p>
              </div>
            </div>

            <div className="upload-panel">

              <div className="upload-symbol">↑</div>

              <h3>Upload your documents</h3>

              <p>
                Select PDF or DOCX files to add them
                to your knowledge base.
              </p>

              <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => {
                  setSelectedFile(e.target.files[0]);
                  setUploadMessage("");
                }}
              />

              <button
                className="primary-button"
                onClick={uploadDocument}
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Upload Document"}
              </button>

              {uploadMessage && (
                <p className="upload-message">
                  {uploadMessage}
                </p>
              )}

            </div>

            <div className="section-heading">
              <div>
                <h3>All Documents</h3>
                <p>{documents.length} documents in your knowledge base.</p>
              </div>
            </div>

            <div className="document-list">

              {documents.map((doc) => (

                <div className="document-row" key={doc._id}>

                  <div className="file-icon">
                    {doc.filename.toLowerCase().endsWith(".pdf")
                      ? "PDF"
                      : "DOC"}
                  </div>

                  <div className="document-info">
                    <strong>{doc.filename}</strong>
                    <p>{doc.total_chunks} text chunks</p>
                  </div>

                  <div className="document-date">
                    {new Date(doc.uploaded_at).toLocaleString()}
                  </div>

                  <span className="document-status">
                    Processed
                  </span>

                </div>

              ))}

              {documents.length === 0 && (
                <p>No documents uploaded yet.</p>
              )}

            </div>

          </section>

        )}

        {/* AI ASSISTANT PAGE */}

        {activePage === "AI Assistant" && (

          <section className="page-content assistant-page">

            <div className="assistant-heading">
              <div className="assistant-avatar">✦</div>
              <div>
                <h3>Knowledge Assistant</h3>
                <p>Ask questions about your uploaded documents.</p>
              </div>
              <span className="system-badge">● Online</span>
            </div>

            <div className="chat-box">

              {messages.length === 0 && (

                <div className="empty-chat">
                  <div>✦</div>
                  <h3>How can I help you today?</h3>
                  <p>
                    Ask anything about the documents
                    in your knowledge base.
                  </p>
                </div>

              )}

              {messages.map((message, index) => (

                <div
                  key={index}
                  className={`message-row ${message.role}`}
                >

                  <div className="message-avatar">
                    {message.role === "user" ? "You" : "AI"}
                  </div>

                  <div className="message-content">

                    <strong>
                      {message.role === "user"
                        ? "You"
                        : "Knowledge Assistant"}
                    </strong>

                    <p>{message.text}</p>

                    {message.sources &&
                      message.sources.length > 0 && (

                      <div className="sources">
                        <strong>Sources</strong>

                        {message.sources.map((source, i) => (
                          <p key={i}>
                            📄 {source.filename}
                            {" · "}
                            Similarity: {source.similarity_score}
                          </p>
                        ))}

                      </div>

                    )}

                  </div>

                </div>

              ))}

              {loading && (
                <div className="typing-indicator">
                  ✦ AI is thinking...
                </div>
              )}

            </div>

            <div className="chat-input-area">

              <input
                type="text"
                placeholder="Ask something about your documents..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
              />

              <button
                onClick={sendMessage}
                disabled={loading}
              >
                Send ↑
              </button>

            </div>

            <p className="chat-disclaimer">
              AI-generated responses are based on your uploaded documents.
            </p>

          </section>

        )}

      </main>

    </div>
  );
}

export default App;
