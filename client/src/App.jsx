import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Chatbot from './components/Chatbot';
import SearchPage from './pages/SearchPage';
import StatisticsPage from './pages/StatisticsPage';

export default function App() {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/statistics" element={<StatisticsPage />} />
        </Routes>
      </main>

      {/* Floating Chatbot */}
      <Chatbot />
    </div>
  );
}
