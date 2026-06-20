import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import UploadCSV from "./components/UploadCSV";
import QuizConfig from "./components/QuizConfig";
import QuizSession from "./components/QuizSession";
import Results from "./components/Results";
import History from "./components/History";

export default function App() {
  return (
    <BrowserRouter>
      <nav>
        <span className="brand">Quiz Builder</span>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/history">History</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/upload" element={<UploadCSV />} />
        <Route path="/config" element={<QuizConfig />} />
        <Route path="/quiz" element={<QuizSession />} />
        <Route path="/results" element={<Results />} />
        <Route path="/history" element={<History />} />
      </Routes>
    </BrowserRouter>
  );
}
