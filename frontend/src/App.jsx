import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Home from './components/Home';
import ProductLaunch from './components/ProductLaunch';
import SupportBot from './components/SupportBot';
import Analytics from './components/Analytics';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300 font-sans flex flex-col">
        {/* Sticky Header Navigation */}
        <Navbar />

        {/* Workspace Panels */}
        <main className="flex-1 w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/launch" element={<ProductLaunch />} />
            <Route path="/support" element={<SupportBot />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </main>

        {/* Global Toast Manager */}
        <Toaster position="bottom-right" reverseOrder={false} />
      </div>
    </Router>
  );
}
