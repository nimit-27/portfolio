import React, { useMemo } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import { HoneycombGrid } from './components/home/HoneycombGrid';
import { HoneycombHome } from './components/home/HoneycombHome';
import { buildPageHoneycombCells, notFound, portfolioPages, PortfolioPage } from './data/honeycomb';

function HoneycombPage({ page }: { page: PortfolioPage }) {
  const cells = useMemo(() => buildPageHoneycombCells(page), [page]);

  return (
    <main className="honeycomb-home">
      <section className="honeycomb-home__stage" aria-labelledby="honeycomb-home-title">
        <div>
          <HoneycombGrid cells={cells} />
        </div>
      </section>
    </main>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HoneycombHome />} />
      {portfolioPages.map((page) => (
        <Route key={page.path} path={page.path} element={<HoneycombPage page={page} />} />
      ))}
      <Route path="*" element={<HoneycombPage page={notFound} />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export { portfolioPages };
export default App;
