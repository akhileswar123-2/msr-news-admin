import { useState } from "react";
import AdminDataStatus from "./AdminDataStatus.jsx";
import useAdminCollection from "./useAdminCollection.js";
import "./EditorWorkspace.css";

const emptyArticle = {
  title: "",
  editor: "",
  status: "In Review",
  summary: "",
  content: "",
  category: "",
  location: "",
  district: "",
  language: "en",
  reporter: "",
  featured: false,
  breaking: false,
};

function EditorWorkspace() {
  const { items: articles, loading, error, create, update, remove } = useAdminCollection("articles");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyArticle);
  const [formMessage, setFormMessage] = useState("");

  const filteredArticles = articles.filter((article) => {
    const searchTerm = search.trim().toLowerCase();
    return article.title.toLowerCase().includes(searchTerm) ||
      article.editor.toLowerCase().includes(searchTerm);
  });

  const publishedCount = articles.filter((article) => article.status === "Published").length;
  const pendingCount = articles.filter((article) =>
    ["In Review", "Pending", "Draft"].includes(article.status)
  ).length;

  const openNewArticleForm = () => {
    setEditingId(null);
    setFormData(emptyArticle);
    setFormMessage("");
    setShowForm(true);
  };

  const openEditForm = (article) => {
    setEditingId(article.id);
    setFormData({
      title: article.title,
      editor: article.editor,
      status: article.status,
      summary: article.summary || "",
      content: article.content || "",
      category: article.category || "",
      location: article.location || "",
      district: article.district || "",
      language: article.language || "en",
      reporter: article.reporter || "",
      featured: article.featured === true,
      breaking: article.breaking === true,
    });
    setFormMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!formData.title.trim() || !formData.editor.trim()) {
      setFormMessage("Enter an article title and assigned editor.");
      return;
    }

    try {
      if (editingId === null) {
        await create(formData);
      } else {
        await update(editingId, formData);
      }
    } catch (requestError) {
      setFormMessage(requestError.message);
      return;
    }

    setShowForm(false);
    setFormData(emptyArticle);
    setFormMessage("");
  };

  const updateStatus = async (id, status) => {
    try {
      await update(id, { status });
    } catch {
      // The collection error is rendered above the records.
    }
  };

  const deleteArticle = async (id) => {
    if (window.confirm("Are you sure you want to delete this article?")) {
      try {
        await remove(id);
      } catch {
        // The collection error is rendered above the records.
      }
    }
  };

  return (
    <div className="editor-workspace">
      <div className="editor-workspace-heading">
        <div>
          <div className="editor-workspace-breadcrumb">Administration / Editor Workspace</div>
          <h1>Editor Workspace</h1>
          <p>Publish complete articles to the public MSR News site.</p>
        </div>
        <button className="editor-add-button" onClick={openNewArticleForm}>
          <span aria-hidden="true">＋</span> Add New
        </button>
      </div>
      <AdminDataStatus loading={loading} error={error} />

      <div className="editor-stats">
        <article className="editor-stat-card">
          <p>Total Records</p><h2>{articles.length}</h2>
        </article>
        <article className="editor-stat-card approved">
          <p>Active / Approved</p><h2>{publishedCount}</h2>
        </article>
        <article className="editor-stat-card pending">
          <p>Pending / Draft</p><h2>{pendingCount}</h2>
        </article>
      </div>

      <section className="editor-records">
        <div className="editor-records-toolbar">
          <div>
            <h2>Records</h2>
            <p>Search and manage submitted news articles.</p>
          </div>
          <label className="editor-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              aria-label="Search articles"
              placeholder="Search records..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <span aria-hidden="true" className="editor-search-filter">▽</span>
          </label>
        </div>

        <div className="editor-table-wrap">
          <table className="editor-table">
            <thead>
              <tr><th>ARTICLE</th><th>ASSIGNED EDITOR</th><th>STATUS</th><th>ACTIONS</th></tr>
            </thead>
            <tbody>
              {filteredArticles.length ? filteredArticles.map((article) => (
                <tr key={article.id}>
                  <td className="editor-article-title">{article.title}</td>
                  <td>{article.editor}</td>
                  <td><span className={`editor-status ${article.status.toLowerCase().replace(/\s+/g, "-")}`}>{article.status}</span></td>
                  <td>
                    <div className="editor-row-actions">
                      <button className="approve" aria-label={`Publish ${article.title}`} title="Publish article" onClick={() => updateStatus(article.id, "Published")}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>
                      </button>
                      <button className="reject" aria-label={`Reject ${article.title}`} title="Reject article" onClick={() => updateStatus(article.id, "Rejected")}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>
                      </button>
                      <button className="edit" aria-label={`Edit ${article.title}`} title="Edit article" onClick={() => openEditForm(article)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20h9" /><path d="m16.5 3.5 4 4L9 19l-5 1 1-5L16.5 3.5Z" /></svg>
                      </button>
                      <button className="delete" aria-label={`Delete ${article.title}`} title="Delete article" onClick={() => deleteArticle(article.id)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td className="editor-empty-row" colSpan="4">No articles found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="editor-modal-overlay">
          <div className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-modal-title">
            <div className="editor-modal-heading">
              <div>
                <h2 id="editor-modal-title">{editingId === null ? "Add Article" : "Edit Article"}</h2>
                <p>Published articles require a summary, full story, category, and location.</p>
              </div>
              <button type="button" className="editor-modal-close" aria-label="Close dialog" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <label className="editor-form-field">
                <span>Article Title</span>
                <input value={formData.title} onChange={(event) => setFormData({ ...formData, title: event.target.value })} placeholder="Enter article title" />
              </label>
              <label className="editor-form-field">
                <span>Assigned Editor</span>
                <input value={formData.editor} onChange={(event) => setFormData({ ...formData, editor: event.target.value })} placeholder="Enter editor name" />
              </label>
              <label className="editor-form-field">
                <span>Summary</span>
                <textarea maxLength={600} value={formData.summary} onChange={(event) => setFormData({ ...formData, summary: event.target.value })} placeholder="Short summary shown on news cards" />
              </label>
              <label className="editor-form-field">
                <span>Full Story</span>
                <textarea className="editor-story-field" maxLength={20000} value={formData.content} onChange={(event) => setFormData({ ...formData, content: event.target.value })} placeholder="Write the article content" />
              </label>
              <div className="editor-form-grid">
                <label className="editor-form-field">
                  <span>Category</span>
                  <input maxLength={80} value={formData.category} onChange={(event) => setFormData({ ...formData, category: event.target.value })} placeholder="e.g. Local News" />
                </label>
                <label className="editor-form-field">
                  <span>Location</span>
                  <input maxLength={160} value={formData.location} onChange={(event) => setFormData({ ...formData, location: event.target.value })} placeholder="City or region" />
                </label>
                <label className="editor-form-field">
                  <span>District (optional)</span>
                  <input maxLength={80} value={formData.district} onChange={(event) => setFormData({ ...formData, district: event.target.value })} placeholder="District" />
                </label>
                <label className="editor-form-field">
                  <span>Language</span>
                  <select value={formData.language} onChange={(event) => setFormData({ ...formData, language: event.target.value })}>
                    <option value="en">English</option>
                    <option value="te">Telugu</option>
                  </select>
                </label>
                <label className="editor-form-field">
                  <span>Reporter (optional)</span>
                  <input maxLength={100} value={formData.reporter} onChange={(event) => setFormData({ ...formData, reporter: event.target.value })} placeholder="Displayed byline (defaults to editor)" />
                </label>
              </div>
              <div className="editor-form-options">
                <label><input type="checkbox" checked={formData.featured} onChange={(event) => setFormData({ ...formData, featured: event.target.checked })} /> Featured story</label>
                <label><input type="checkbox" checked={formData.breaking} onChange={(event) => setFormData({ ...formData, breaking: event.target.checked })} /> Breaking news</label>
              </div>
              <label className="editor-form-field">
                <span>Status</span>
                <select value={formData.status} onChange={(event) => setFormData({ ...formData, status: event.target.value })}>
                  <option>In Review</option>
                  <option>Pending</option>
                  <option>Draft</option>
                  <option>Published</option>
                  <option>Rejected</option>
                </select>
              </label>
              {formMessage && <p className="editor-form-message">{formMessage}</p>}
              <div className="editor-form-actions">
                <button type="button" className="editor-cancel-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="editor-save-button">{editingId === null ? "Add Article" : "Save Changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EditorWorkspace;
