import { useState } from "react";
import "./Settings.css";

const settingsStorageKey = "msr-admin-settings";

const defaultSettings = {
  platformName: "MSR NEWS",
  defaultLocation: "Hyderabad",
  timezone: "Asia/Kolkata",
  emailNotifications: true,
  breakingNewsAlerts: true,
  editorApprovalRequired: true,
};

const isSettingsRecord = (value) =>
  value !== null &&
  typeof value === "object" &&
  typeof value.platformName === "string" &&
  typeof value.defaultLocation === "string" &&
  typeof value.timezone === "string" &&
  typeof value.emailNotifications === "boolean" &&
  typeof value.breakingNewsAlerts === "boolean" &&
  typeof value.editorApprovalRequired === "boolean";

const getInitialSettings = () => {
  try {
    const savedValue = window.localStorage.getItem(settingsStorageKey);
    if (!savedValue) {
      return {
        settings: { ...defaultSettings },
        savedSettings: { ...defaultSettings },
        message: "",
      };
    }

    const parsedValue = JSON.parse(savedValue);
    if (!isSettingsRecord(parsedValue)) {
      return {
        settings: { ...defaultSettings },
        savedSettings: { ...defaultSettings },
        message: "Saved preferences have an invalid format. Update them and save again.",
      };
    }

    return {
      settings: parsedValue,
      savedSettings: parsedValue,
      message: "",
    };
  } catch {
    return {
      settings: { ...defaultSettings },
      savedSettings: { ...defaultSettings },
      message: "Could not read saved preferences from this browser.",
    };
  }
};

function Settings() {
  const [initialSettings] = useState(getInitialSettings);
  const [settings, setSettings] = useState(initialSettings.settings);
  const [savedSettings, setSavedSettings] = useState(initialSettings.savedSettings);
  const [message, setMessage] = useState(initialSettings.message);

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setMessage("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!settings.platformName.trim() || !settings.defaultLocation.trim()) {
      setMessage("Enter a platform name and default location.");
      return;
    }

    const updatedSettings = {
      ...settings,
      platformName: settings.platformName.trim(),
      defaultLocation: settings.defaultLocation.trim(),
    };

    try {
      window.localStorage.setItem(settingsStorageKey, JSON.stringify(updatedSettings));
      setSettings(updatedSettings);
      setSavedSettings(updatedSettings);
      setMessage("Settings saved in this browser.");
    } catch {
      setMessage("Unable to save settings in this browser. Check browser storage permissions.");
    }
  };

  const resetChanges = () => {
    setSettings(savedSettings);
    setMessage("");
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <div className="settings-breadcrumb">Administration / Settings</div>
          <h1>Settings</h1>
          <p>Manage platform preferences and editorial defaults.</p>
        </div>
      </div>

      <form className="settings-form" onSubmit={handleSubmit}>
        <section className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon">⚙</span>
            <div><h2>General</h2><p>Set the public name and regional defaults for your platform.</p></div>
          </div>
          <div className="settings-fields">
            <label className="settings-field">
              <span>Platform Name</span>
              <input value={settings.platformName} onChange={(event) => updateSetting("platformName", event.target.value)} />
            </label>
            <label className="settings-field">
              <span>Default Location</span>
              <input value={settings.defaultLocation} onChange={(event) => updateSetting("defaultLocation", event.target.value)} />
            </label>
            <label className="settings-field">
              <span>Time Zone</span>
              <select value={settings.timezone} onChange={(event) => updateSetting("timezone", event.target.value)}>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York (ET)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
              </select>
            </label>
          </div>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon notification">♢</span>
            <div><h2>Notifications</h2><p>Choose which platform events should send notifications.</p></div>
          </div>
          <div className="settings-options">
            <label className="settings-option">
              <span><strong>Email Notifications</strong><small>Send important platform updates to administrators.</small></span>
              <input type="checkbox" checked={settings.emailNotifications} onChange={(event) => updateSetting("emailNotifications", event.target.checked)} />
            </label>
            <label className="settings-option">
              <span><strong>Breaking News Alerts</strong><small>Notify readers when a breaking news alert is published.</small></span>
              <input type="checkbox" checked={settings.breakingNewsAlerts} onChange={(event) => updateSetting("breakingNewsAlerts", event.target.checked)} />
            </label>
          </div>
        </section>

        <section className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-section-icon editorial">▤</span>
            <div><h2>Editorial</h2><p>Set the review process for submitted news articles.</p></div>
          </div>
          <div className="settings-options">
            <label className="settings-option">
              <span><strong>Require Editor Approval</strong><small>Keep reporter submissions in review until an editor approves them.</small></span>
              <input type="checkbox" checked={settings.editorApprovalRequired} onChange={(event) => updateSetting("editorApprovalRequired", event.target.checked)} />
            </label>
          </div>
        </section>

        <div className="settings-footer">
          <div aria-live="polite" className={message.startsWith("Settings saved") ? "settings-message success" : "settings-message"}>
            {message}
          </div>
          <div className="settings-actions">
            <button type="button" className="settings-reset" onClick={resetChanges}>Reset Changes</button>
            <button type="submit" className="settings-save">Save Settings</button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Settings;
