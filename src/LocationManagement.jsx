import { useState } from "react";
import "./LocationManagement.css";

const initialLocations = [
  { id: 1, name: "Hyderabad", type: "City", status: "Active" },
  { id: 2, name: "Vijayawada", type: "City", status: "Active" },
  { id: 3, name: "Guntur", type: "District", status: "Active" },
  { id: 4, name: "Warangal", type: "District", status: "Active" },
  { id: 5, name: "Telangana", type: "State", status: "Active" },
];

const emptyLocation = { name: "", type: "City", status: "Active" };

function LocationManagement() {
  const [locations, setLocations] = useState(initialLocations);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyLocation);
  const [formMessage, setFormMessage] = useState("");

  const filteredLocations = locations.filter((location) => {
    const term = search.trim().toLowerCase();
    return (location.name.toLowerCase().includes(term) || location.type.toLowerCase().includes(term)) &&
      (filter === "All" || location.type === filter);
  });
  const activeCount = locations.filter((location) => location.status === "Active").length;
  const inactiveCount = locations.length - activeCount;

  const openNewForm = () => {
    setEditingId(null);
    setFormData(emptyLocation);
    setFormMessage("");
    setShowForm(true);
  };

  const openEditForm = (location) => {
    setEditingId(location.id);
    setFormData({ name: location.name, type: location.type, status: location.status });
    setFormMessage("");
    setShowForm(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = formData.name.trim();
    if (!name) {
      setFormMessage("Enter a location name.");
      return;
    }

    if (locations.some((location) =>
      location.id !== editingId && location.name.toLowerCase() === name.toLowerCase() && location.type === formData.type
    )) {
      setFormMessage("This location already exists for the selected type.");
      return;
    }

    const updatedLocation = { ...formData, name };
    if (editingId === null) {
      setLocations((current) => [{ id: Date.now(), ...updatedLocation }, ...current]);
    } else {
      setLocations((current) =>
        current.map((location) => location.id === editingId ? { ...location, ...updatedLocation } : location)
      );
    }
    setShowForm(false);
    setFormData(emptyLocation);
  };

  const toggleStatus = (id) => {
    setLocations((current) => current.map((location) =>
      location.id === id
        ? { ...location, status: location.status === "Active" ? "Inactive" : "Active" }
        : location
    ));
  };

  const deleteLocation = (id) => {
    if (window.confirm("Are you sure you want to delete this location?")) {
      setLocations((current) => current.filter((location) => location.id !== id));
    }
  };

  return (
    <div className="location-page">
      <div className="location-heading">
        <div>
          <div className="location-breadcrumb">Administration / Location Management</div>
          <h1>Location Management</h1>
          <p>Manage the cities, districts, and regions used to organize news.</p>
        </div>
        <button className="location-add-button" onClick={openNewForm}>＋ Add Location</button>
      </div>

      <div className="location-stats">
        <article><p>Total Locations</p><h2>{locations.length}</h2></article>
        <article className="active"><p>Active Locations</p><h2>{activeCount}</h2></article>
        <article className="inactive"><p>Inactive Locations</p><h2>{inactiveCount}</h2></article>
      </div>

      <section className="location-records">
        <div className="location-toolbar">
          <div><h2>Locations</h2><p>Search locations or filter by type.</p></div>
          <div className="location-filters">
            <label className="location-search">
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search locations" placeholder="Search locations..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <select aria-label="Filter locations by type" value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option>All</option><option>City</option><option>District</option><option>State</option>
            </select>
          </div>
        </div>

        <div className="location-table-wrap">
          <table className="location-table">
            <thead><tr><th>LOCATION</th><th>TYPE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {filteredLocations.length ? filteredLocations.map((location) => (
                <tr key={location.id}>
                  <td className="location-name">{location.name}</td>
                  <td>{location.type}</td>
                  <td><span className={`location-status ${location.status.toLowerCase()}`}>{location.status}</span></td>
                  <td>
                    <div className="location-actions">
                      <button className={location.status === "Active" ? "deactivate" : "activate"} aria-label={`${location.status === "Active" ? "Deactivate" : "Activate"} ${location.name}`} onClick={() => toggleStatus(location.id)}>
                        {location.status === "Active" ? "Ⅱ" : "▶"}
                      </button>
                      <button className="edit" aria-label={`Edit ${location.name}`} onClick={() => openEditForm(location)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20h9" /><path d="m16.5 3.5 4 4L9 19l-5 1 1-5L16.5 3.5Z" /></svg>
                      </button>
                      <button className="delete" aria-label={`Delete ${location.name}`} onClick={() => deleteLocation(location.id)}>
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              )) : <tr><td className="location-empty" colSpan="4">No locations found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="location-modal-overlay">
          <div className="location-modal" role="dialog" aria-modal="true" aria-labelledby="location-modal-title">
            <div className="location-modal-heading">
              <div><h2 id="location-modal-title">{editingId === null ? "Add Location" : "Edit Location"}</h2><p>Enter the location details.</p></div>
              <button type="button" className="location-close" aria-label="Close dialog" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <label className="location-form-field">
                <span>Location Name</span>
                <input value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} placeholder="Enter location name" />
              </label>
              <label className="location-form-field">
                <span>Location Type</span>
                <select value={formData.type} onChange={(event) => setFormData({ ...formData, type: event.target.value })}>
                  <option>City</option><option>District</option><option>State</option>
                </select>
              </label>
              <label className="location-form-field">
                <span>Status</span>
                <select value={formData.status} onChange={(event) => setFormData({ ...formData, status: event.target.value })}>
                  <option>Active</option><option>Inactive</option>
                </select>
              </label>
              {formMessage && <p className="location-form-message">{formMessage}</p>}
              <div className="location-form-actions">
                <button type="button" className="location-cancel" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="location-save">{editingId === null ? "Add Location" : "Save Changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default LocationManagement;
