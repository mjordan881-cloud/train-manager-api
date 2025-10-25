import React, { useState } from "react";
import axios from "axios";
import "./dashboard.css";

const API_URL = "http://localhost:5000/api/inspections/train/";
const UPLOAD_URL = "http://localhost:5000/api/inspections/upload";

export default function TrainDashboard() {
  const [trainNumber, setTrainNumber] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileType, setFileType] = useState("");

  const fetchData = async () => {
    if (!trainNumber) return alert("Enter a train number first!");
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}${trainNumber}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
      alert("Error fetching data. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!trainNumber || !fileType || !selectedFile)
      return alert("Please fill in all fields before uploading.");

    const formData = new FormData();
    formData.append("train_number", trainNumber);
    formData.append("file_type", fileType);
    formData.append("file", selectedFile);

    try {
      const res = await axios.post(UPLOAD_URL, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("✅ File uploaded successfully!");
      console.log(res.data);
      fetchData(); // refresh inspection data
    } catch (err) {
      console.error("Upload error:", err);
      alert("❌ Upload failed. Check backend logs or file path.");
    }
  };

  return (
    <div className="dashboard">
      <h1>🚆 Drummac Train Manager Dashboard</h1>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Enter Train Number (e.g., 7113)"
          value={trainNumber}
          onChange={(e) => setTrainNumber(e.target.value)}
        />
        <button onClick={fetchData}>Fetch Records</button>
      </div>

      {/* UPLOAD SECTION */}
      <div className="upload-section">
        <h2>📁 Upload Inspection File</h2>
        <form onSubmit={handleFileUpload}>
          <select
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
          >
            <option value="">Select File Type</option>
            <option value="MAP 9">MAP 9</option>
            <option value="MAP 10C">MAP 10C</option>
            <option value="MAP 100">MAP 100</option>
            <option value="MAP 1173">MAP 1173</option>
            <option value="Cover Sheet">Cover Sheet</option>
            <option value="Locomotive Template">Locomotive Template</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="file"
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
          <button type="submit">Upload File</button>
        </form>
      </div>

      {loading && <p>Loading...</p>}

      {data && (
        <div className="results">
          <h2>Train #{data.train_number}</h2>
          <p>Total Inspections: {data.inspection_count}</p>

          {data.inspections.map((insp) => (
            <div key={insp.inspection_id} className="inspection-card">
              <h3>Inspection Date: {insp.inspection_date}</h3>
              <p>Shift: {insp.shift}</p>
              <p>Status: {insp.status}</p>

              {insp.files.length > 0 ? (
                <ul>
                  {insp.files.map((f) => (
                    <li key={f.id}>
                      📄 {f.file_type} — {f.filename} (
                      {new Date(f.uploaded_at).toLocaleString()})
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No files uploaded for this inspection yet.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
