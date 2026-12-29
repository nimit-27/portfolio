import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HoneycombCell, HoneycombGrid } from './HoneycombGrid';
import { HexagonExpandTransition, HoneycombTransitionMode, HoneycombVanishTransition } from './HoneycombTransitions';
import { honeycombCells } from '../../data/honeycomb';

export function HoneycombHome() {
  const navigate = useNavigate();
  const transitionModes = useMemo<{ id: HoneycombTransitionMode; label: string }[]>(() => [
    { id: 'expand', label: 'Zoom hex' },
    { id: 'vanish', label: 'Vanish cells' },
  ], []);
  const [transitionModeIndex, setTransitionModeIndex] = useState(1);
  const [selectedCell, setSelectedCell] = useState<HoneycombCell | null>(null);
  const activeTransitionMode = transitionModes[transitionModeIndex];

  const toggleTransitionMode = () => {
    setSelectedCell(null);
    setTransitionModeIndex((currentIndex) => (currentIndex + 1) % transitionModes.length);
  };

  const handleNavigate = (cell: HoneycombCell) => {
    if (selectedCell || !cell.route) {
      return;
    }
    setSelectedCell(cell);
  };

  useEffect(() => {
    if (!selectedCell?.route) {
      return undefined;
    }

    const route = selectedCell.route;
    // Allow the page reveal (expand) or staggered cell dismissal (vanish) to finish.
    const timeout = window.setTimeout(() => navigate(route), activeTransitionMode.id === 'expand' ? 1500 : 2000);
    return () => window.clearTimeout(timeout);
  }, [activeTransitionMode.id, navigate, selectedCell]);

  return (
    <main className="honeycomb-home">
      <section className="honeycomb-home__stage" aria-labelledby="honeycomb-home-title">
        <button className="honeycomb-transition-toggle" type="button" onClick={toggleTransitionMode}>
          <span>Transition</span>
          <strong>{activeTransitionMode.label}</strong>
        </button>
        <div>
          <HoneycombGrid cells={honeycombCells} selectedCellId={selectedCell?.id ?? null} transitionMode={activeTransitionMode.id} onNavigate={handleNavigate} />
        </div>
        {activeTransitionMode.id === 'expand' ? (
          <HexagonExpandTransition activeCell={selectedCell} />
        ) : (
          <HoneycombVanishTransition activeCell={selectedCell} />
        )}
      </section>
    </main>
  );
}
