import { useState } from "react";
import "./CategoryManagement.css";

const initialCategories = [
  { id: 1, name: "Local News", description: "News and updates from local communities", status: "Active" },
  { id: 2, name: "Politics", description: "Government, elections, and public policy", status: "Active" },
  { id: 3, name: "Education", description: "Schools, colleges, and education policy", status: "Active" },
  { id: 4, name: "Sports", description: "Local, national, and international sports", status: "Active" },
  { id: 5, name: "Crime", description: "Public safety and police reports", status: "Active" },
  { id: 6, name: "Entertainment", description: "Film, television, culture, and events", status: "Inactive" },
];

const emptyCategory = { name: "", description: "", status: "Active" };

function CategoryManagement() {
  const [categories, setCategories] = useState(initialCategories);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyCategory);
  const [formMessage, setFormMessage] = useState("");

  const filteredCategories = categories.filter((category) => {
    const searchTerm = search.trim().toLowerCase();
    return category.name.toLowerCase().includes(searchTerm) ||
      category.description.toLowerCase().includes(searchTerm);
  });

  const activeCount = categories.filter((category) => category.status === "Active").length;
  const inactiveCount = categories.length - activeCount;

  const openNewCategoryForm = () => {
    setEditingId(null);
    setFormData(emptyCategory);
    setFormMessage("");
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingId(category.id);
    setFormData({
      name: category.name,
      description: category.description,
      status: category.status,
    });
    setFormMessage("");
    setShowForm(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = formData.name.trim();
    const description = formData.description.trim();
    if (!name || !description) {
      setFormMessage("Enter a category name and description.");
      return;
    }

    const duplicateName = categories.some((category) =>
      category.id !== editingId && category.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicateName) {
      setFormMessage("A category with this name already exists.");
      return;
    }

    const updatedCategory = { ...formData, name, description };
    if (editingId === null) {
      setCategories((current) => [{ id: Date.now(), ...updatedCategory }, ...current]);
    } else {
      setCategories((current) =>
        current.map((category) =>
          category.id === editingId ? { ...category, ...updatedCategory } : category
        )
      );
    }

    setShowForm(false);
    setFormData(emptyCategory);
    setFormMessage("");
  };

  const toggleStatus = (id) => {
    setCategories((current) =>
      current.map((category) =>
        category.id === id
          ? { ...category, status: category.status === "Active" ? "Inactive" : "Active" }
          : category
      )
    );
  };

  const deleteCategory = (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      setCategories((current) => current.filter((category) => category.id !== id));
    }
  };

  return (
    <div className="category-management">
      <div className="category-page-heading">
        <div>
          <div className="category-breadcrumb">Administration / Categories</div>
          <h1>Category Management</h1>
          <p>Organize and maintain the categories used for news articles.</p>
        </div>
        <button className="category-add-button" onClick={openNewCategoryForm}>
          <span aria-hidden="true">＋</span> Add Category
        </button>
      </div>

      <div className="category-stats">
        <article className="category-stat-card">
          <p>Total Categories</p><h2>{categories.length}</h2>
        </article>
        <article className="category-stat-card active">
          <p>Active Categories</p><h2>{activeCount}</h2>
        </article>
        <article className="category-stat-card inactive">
          <p>Inactive Categories</p><h2>{inactiveCount}</h2>
        </article>
      </div>

      <section className="category-records">
        <div className="category-records-toolbar">
          <div>
            <h2>News Categories</h2>
            <p>Search and manage news categories.</p>
          </div>
          <label className="category-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              aria-label="Search categories"
              placeholder="Search categories..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <span aria-hidden="true" className="category-search-filter">▽</span>
          </label>
        </div>

        <div className="category-table-wrap">
          <table className="category-table">
            <thead>
              <tr><th>CATEGORY</th><th>DESCRIPTION</th><th>STATUS</th><th>ACTIONS</th></tr>
            </thead>
            <tbody>
              {filteredCategories.length ? filteredCategories.map((category) => (
                <tr key={category.id}>
                  <td className="category-name">{category.name}</td>
                  <td>{category.description}</td>
                  <td><span className={`category-status ${category.status.toLowerCase()}`}>{category.status}</span></td>
                  <td>
                    <div className="category-actions">
                      <button
                        className={category.status === "Active" ? "deactivate" : "activate"}
                        aria-label={`${category.status === "Active" ? "Deactivate" : "Activate"} ${category.name}`}
                        title={category.status === "Active" ? "Deactivate category" : "Activate category"}
                        onClick={() => toggleStatus(category.id)}
                      >
                        {category.status === "Active" ? "Ⅱ" : "▶"}
                      </button>
                      <button className="edit" aria-label={`Edit ${category.name}`} title="Edit category" onClick={() => openEditForm(category)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20h9" /><path d="m16.5 3.5 4 4L9 19l-5 1 1-5L16.5 3.5Z" /></svg>
                      </button>
                      <button className="delete" aria-label={`Delete ${category.name}`} title="Delete category" onClick={() => deleteCategory(category.id)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td className="category-empty" colSpan="4">No categories found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="category-modal-overlay">
          <div className="category-modal" role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
            <div className="category-modal-heading">
              <div>
                <h2 id="category-modal-title">{editingId === null ? "Add Category" : "Edit Category"}</h2>
                <p>Enter the category details.</p>
              </div>
              <button type="button" className="category-modal-close" aria-label="Close dialog" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <label className="category-form-field">
                <span>Category Name</span>
                <input value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} placeholder="Enter category name" />
              </label>
              <label className="category-form-field">
                <span>Description</span>
                <textarea value={formData.description} onChange={(event) => setFormData({ ...formData, description: event.target.value })} placeholder="Describe this category" rows="3" />
              </label>
              <label className="category-form-field">
                <span>Status</span>
                <select value={formData.status} onChange={(event) => setFormData({ ...formData, status: event.target.value })}>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              {formMessage && <p className="category-form-message">{formMessage}</p>}
              <div className="category-form-actions">
                <button type="button" className="category-cancel-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="category-save-button">{editingId === null ? "Add Category" : "Save Changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoryManagement;
