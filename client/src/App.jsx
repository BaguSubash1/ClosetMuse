import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Wardrobe from './pages/Wardrobe';
import Outfits from './pages/Outfits';

export default function App() {
  const [outfits, setOutfits] = useState([]);
  const [outfitContext, setOutfitContext] = useState(null);
  const navigate = useNavigate();

  const handleGenerateOutfits = async (wardrobe, context) => {
    const res = await fetch('/api/generate-outfits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wardrobe, context }),
    });

    if (!res.ok) {
      const { error } = await res.json();
      throw new Error(error || 'Failed to generate outfits');
    }

    const data = await res.json();
    setOutfits(data);
    setOutfitContext(context);
    navigate('/outfits');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            <span className="text-purple-600">Closet</span>Muse
          </h1>
          <nav className="flex gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-purple-100 text-purple-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              Wardrobe
            </NavLink>
            <NavLink
              to="/outfits"
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-purple-100 text-purple-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              Outfits
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <Routes>
          <Route path="/" element={<Wardrobe onGenerateOutfits={handleGenerateOutfits} />} />
          <Route path="/outfits" element={<Outfits outfits={outfits} context={outfitContext} />} />
        </Routes>
      </main>
    </div>
  );
}
