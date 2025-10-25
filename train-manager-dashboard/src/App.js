import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import TrainDashboard from "./components/TrainDashboard";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<TrainDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
