import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage      from "./pages/HomePage";
import PartsPage     from "./pages/PartsPage";
import PartDetailPage from "./pages/PartDetailPage";
import SellPage      from "./pages/SellPage";
import "./index.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={<HomePage />} />
        <Route path="/parts"     element={<PartsPage />} />
        <Route path="/parts/:id" element={<PartDetailPage />} />
        <Route path="/sell"      element={<SellPage />} />
      </Routes>
    </BrowserRouter>
  );
}
