import React from "react";
import { useEffect, useRef, useState } from "react";
import Viewer from "./components/Viewer";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

export default function App() {
  const [file, setFile] = useState(null);
  const [backgroundColor, setBackgroundColor] = useState("#20242c");
  const [wireframe, setWireframe] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [materialColor, setMaterialColor] = useState("#ffffff");
  const [hdriFile, setHdriFile] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/settings`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not fetch settings");
        return response.json();
      })
      .then((data) => {
        if (active && data) {
          setBackgroundColor(data.backgroundColor || "#20242c");
          setWireframe(Boolean(data.wireframe));
        }
      })
      .catch((error) => console.warn(error.message));
    return () => { active = false; };
  }, []);

  async function handleUpload(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const extension = selected.name.split(".").pop().toLowerCase();

    if (!["glb", "gltf"].includes(extension)) {
      setNotice({ type: "error", text: "Only .glb and .gltf files are accepted." });
      event.target.value = "";
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      setNotice({ type: "error", text: "File size must be less than 50 MB." });
      event.target.value = "";
      return;
    }

    setBusy(true);
    setNotice({ type: "", text: "" });
    const formData = new FormData();
    formData.append("model", selected);

    try {
      const response = await fetch(`${API_URL}/api/models/upload`, {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Upload failed");
      setFile(selected);
      setNotice({ type: "success", text: "Model uploaded successfully." });
    } catch (error) {
      setNotice({ type: "error", text: `Upload failed: ${error.message}. Check that the backend is running.` });
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  async function saveSettings() {
    setBusy(true);
    try {
      const response = await fetch(`${API_URL}/api/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backgroundColor, wireframe })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save settings");
      setNotice({ type: "success", text: "Viewer settings saved to MongoDB." });
    } catch (error) {
      setNotice({ type: "error", text: `Save failed: ${error.message}. Check MongoDB and backend connection.` });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">3D</span><span>STUDIO<span className="brand-dot">.</span></span></a>
        <div className="topbar-right"><span className="live-dot" /> Interactive Product Viewer</div>
      </header>

      <main className="page-content">
        <section className="intro">
          <div><p className="eyebrow">PRODUCT EXPERIENCE</p><h1>3D Product Viewer</h1><p className="subtitle">Upload, inspect and customize your 3D models in real time.</p></div>
          <div className="viewer-badge"><span className="live-dot" /> VIEWER READY</div>
        </section>

        <div className="workspace">
          <section className="preview-panel">
            <div className="panel-heading"><div><h2>Live Preview</h2><p>Interactive 3D workspace</p></div><span className="format-pill">GLB / GLTF</span></div>
            <Viewer file={file} backgroundColor={backgroundColor} wireframe={wireframe} materialColor={materialColor} hdriFile={hdriFile} />
            <div className="viewer-hints"><span><b>↻</b> Drag to rotate</span><span><b>＋</b> Scroll to zoom</span><span><b>⇥</b> Right-drag to pan</span></div>
          </section>

          <aside className="settings-panel">
            <div className="panel-heading"><div><h2>Viewer Settings</h2><p>Customize your experience</p></div><span className="settings-icon">⚙</span></div>

            <div className="setting-block">
              <div className="setting-title"><span className="number">01</span><div><h3>3D Model</h3><p>Upload your product model</p></div></div>
              <button className="upload-area" onClick={() => inputRef.current?.click()} disabled={busy}>
                <span className="upload-icon">↑</span><strong>{busy ? "Please wait..." : "Choose a 3D model"}</strong><small>GLB or GLTF · Maximum 50 MB</small>
              </button>
              <input ref={inputRef} type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={handleUpload} hidden />
              {file && <div className="selected-file"><span>▧</span><span className="selected-name">{file.name}</span><span className="file-check">✓</span></div>}
            </div>

            <div className="setting-divider" />
            <div className="setting-block">
              <div className="setting-title"><span className="number">02</span><div><h3>Background</h3><p>Choose your canvas color</p></div></div>
              <div className="color-row"><label className="color-swatch" style={{ backgroundColor }}><input aria-label="Background color" type="color" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} /></label><span className="hex-value">{backgroundColor.toUpperCase()}</span><button className="reset-button" onClick={() => setBackgroundColor("#20242c")}>Reset</button></div>
            </div>

            <div className="setting-divider" />
            <div className="setting-block">
              <div className="setting-title">
                <span className="number">03</span>
                <div>
                  <h3>Material Color</h3>
                  <p>Change your model color</p>
                </div>
              </div>

              <div className="color-row">
                <label className="color-swatch" style={{ backgroundColor: materialColor }}>
                  <input
                    type="color"
                    value={materialColor}
                    onChange={(e) => setMaterialColor(e.target.value)}
                  />
                </label>
                <span className="hex-value">{materialColor.toUpperCase()}</span>
                <button className="reset-button" onClick={() => setMaterialColor("#ffffff")}>
                  Reset
                </button>
              </div>
            </div>
            <div className="setting-divider" />

            <div className="setting-block">
              <div className="setting-title">
                <span className="number">04</span>
                <div>
                  <h3>HDRI Environment</h3>
                  <p>Upload environment lighting</p>
                </div>
              </div>

              <label className="upload-area">
                <span className="upload-icon">↑</span>
                <strong>{hdriFile ? hdriFile.name : "Choose HDRI file"}</strong>
                <small>HDR format only</small>
                <input
                  type="file"
                  accept=".hdr"
                  onChange={(e) => setHdriFile(e.target.files?.[0] || null)}
                  hidden
                />
              </label>
            </div>
            <div className="setting-divider" />

<div className="setting-block">
  <div className="setting-title">
    <span className="number">05</span>
    <div>
      <h3>Product Annotations</h3>
      <p>Show product information</p>
    </div>
  </div>

  <div className="annotation-info">
    <span>●</span>
    <div>
      <strong>Product Details</strong>
      <small>Explore important product features</small>
    </div>
  </div>
</div>
            <div className="setting-divider" />
            <div className="setting-block">
              <div className="setting-title"><span className="number">06</span><div><h3>Display Mode</h3><p>Adjust model appearance</p></div></div>
              <label className="toggle-row"><span><strong>Wireframe mode</strong><small>Show mesh geometry</small></span><input type="checkbox" checked={wireframe} onChange={(e) => setWireframe(e.target.checked)} /><span className="toggle-ui" /></label>
            </div>

            <button className="save-button" onClick={saveSettings} disabled={busy}><span>Save Viewer Settings</span><span>→</span></button>
            {notice.text && <div className={`notice ${notice.type}`} role="status">{notice.text}</div>}
            <p className="save-hint">Your settings are stored securely in the database.</p>
          </aside>
        </div>
        <footer className="footer"><span>3D STUDIO © 2026</span><span>POWERED BY THREE.JS</span></footer>
      </main>
    </div>
  );
}