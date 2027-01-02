import React, { useMemo, useState } from 'react';
import { Hexagon, HexGrid, Layout } from 'react-hexgrid';
import { useNavigate } from 'react-router-dom';

export type HoneycombCell = {
  id: string;
  row: number;
  column: number;
  route?: string;
  data: {
    title?: string;
    subtitle?: string;
    description?: string;
    icon?: string;
    image?: { src?: string; alt: string };
  };
  tone?: 'gold' | 'violet' | 'blue' | 'mint' | 'ember';
};

type HoneycombGridProps = {
  cells: HoneycombCell[];
  className?: string;
  selectedCellId?: string | null;
  transitionMode?: 'expand' | 'vanish';
  onNavigate?: (cell: HoneycombCell) => void;
};

type PositionedHoneycombCell = HoneycombCell & {
  q: number;
  r: number;
  s: number;
};

const HEX_SIZE = 12.2;
const FLAT_HEX_WIDTH_STEP = HEX_SIZE * 1.5;
const FLAT_HEX_HEIGHT_STEP = HEX_SIZE * Math.sqrt(3);

type NeighborDirection =
  | 'right'
  | 'left'
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left'
  | 'none';

function offsetToCube(cell: HoneycombCell): PositionedHoneycombCell {
  const q = cell.column;
  const r = cell.row - Math.floor(cell.column / 2);
  const s = -q - r;

  return { ...cell, q, r, s };
}

function cellDistance(a: PositionedHoneycombCell, b: PositionedHoneycombCell) {
  return Math.max(Math.abs(a.q - b.q), Math.abs(a.r - b.r), Math.abs(a.s - b.s));
}

function getHexCenter(cell: PositionedHoneycombCell) {
  return {
    x: cell.q * FLAT_HEX_WIDTH_STEP,
    y: (cell.r + (cell.q / 2)) * FLAT_HEX_HEIGHT_STEP,
  };
}

function getNeighborDirection(cell: PositionedHoneycombCell, hovered: PositionedHoneycombCell): NeighborDirection {
  const dq = cell.q - hovered.q;
  const dr = cell.r - hovered.r;
  const ds = cell.s - hovered.s;

  if (dq === 1 && dr === 0 && ds === -1) {
    return 'right';
  }

  if (dq === -1 && dr === 0 && ds === 1) {
    return 'left';
  }

  if (dq === 1 && dr === -1 && ds === 0) {
    return 'top-right';
  }

  if (dq === 0 && dr === -1 && ds === 1) {
    return 'top-left';
  }

  if (dq === 0 && dr === 1 && ds === -1) {
    return 'bottom-right';
  }

  if (dq === -1 && dr === 1 && ds === 0) {
    return 'bottom-left';
  }

  return 'none';
}

export function HoneycombGrid({ cells, className = '', selectedCellId = null, transitionMode, onNavigate }: HoneycombGridProps) {
  const navigate = useNavigate();
  const [hoveredCellId, setHoveredCellId] = useState<string | null>(null);
  const positionedCells = useMemo(() => cells.map(offsetToCube), [cells]);
  const hoveredCell = useMemo(
    () => positionedCells.find((cell) => cell.id === hoveredCellId) ?? null,
    [positionedCells, hoveredCellId]
  );
  const vanishTargetCenter = useMemo(() => {
    const firstCell = positionedCells.reduce<PositionedHoneycombCell | null>((currentFirstCell, cell) => {
      if (!currentFirstCell) {
        return cell;
      }

      if (cell.row < currentFirstCell.row || (cell.row === currentFirstCell.row && cell.column < currentFirstCell.column)) {
        return cell;
      }

      return currentFirstCell;
    }, null);

    return firstCell ? getHexCenter(firstCell) : { x: 0, y: 0 };
  }, [positionedCells]);

  const openRoute = (cell: HoneycombCell) => {
    if (!cell.route) {
      return;
    }

    if (onNavigate) {
      onNavigate(cell);
      return;
    }

    // Grids without a transition handler navigate immediately.
    navigate(cell.route);
  };

  return (
    <div className={`honeycomb-grid ${transitionMode ? `honeycomb-grid--${transitionMode}` : ''} ${selectedCellId ? 'is-transitioning' : ''} ${className}`} onMouseLeave={() => setHoveredCellId(null)}>
      <HexGrid width="100%" height="100%" viewBox="-35 -28 118 88" className="honeycomb-grid__svg">
        <Layout size={{ x: 12.2, y: 12.2 }} flat={true} spacing={1} origin={{ x: -60, y: -20 }}>
          {positionedCells.map((cell) => {
            const distance = hoveredCell ? cellDistance(cell, hoveredCell) : undefined;
            const reaction = distance === 0 ? 'active' : distance === 1 ? 'neighbor' : distance === 2 ? 'nearby' : 'idle';
            const { title, subtitle, icon, image } = cell.data;
            const isNavigationCell = Boolean(cell.route && title);
            const direction = distance === 1 && hoveredCell ? getNeighborDirection(cell, hoveredCell) : 'none';
            const isSelected = selectedCellId === cell.id;
            const transitionClass = selectedCellId ? (isSelected ? 'is-selected' : 'is-dismissing') : '';
            const cellCenter = getHexCenter(cell);

            return (
              <Hexagon
                className={`honeycomb-grid__cell honeycomb-grid__cell--${isNavigationCell ? 'nav' : 'decor'} honeycomb-grid__cell--${cell.tone ?? 'violet'} is-${reaction} direction-${direction} ${transitionClass}`}
                q={cell.q}
                r={cell.r}
                s={cell.s}
                key={cell.id}
                data-row={cell.row}
                data-column={cell.column}
                style={
                  {
                    '--vanish-index': (cell.row * 7) + cell.column,
                    '--vanish-to-corner-x': `${vanishTargetCenter.x - cellCenter.x}px`,
                    '--vanish-to-corner-y': `${vanishTargetCenter.y - cellCenter.y}px`,
                  } as React.CSSProperties
                }
                role={isNavigationCell ? 'link' : 'img'}
                aria-label={isNavigationCell ? `${title}: ${subtitle}` : image?.alt ?? `Decorative honeycomb cell row ${cell.row} column ${cell.column}`}
                tabIndex={isNavigationCell ? 0 : -1}
                onMouseEnter={() => setHoveredCellId(cell.id)}
                onClick={() => openRoute(cell)}
                onKeyDown={(event: React.KeyboardEvent<SVGGElement>) => {
                  if (isNavigationCell && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    openRoute(cell);
                  }
                }}
              >
                <foreignObject x="-9.3" y="-8.9" width="18.6" height="17.8" className="honeycomb-grid__content-shell">
                  <div className={`honeycomb-grid__content${image?.src ? ' honeycomb-grid__content--image' : ''}`}>
                    {image?.src && (
                      <img className="honeycomb-grid__self-image" src={image.src} alt={image.alt} />
                    )}
                    <span className="honeycomb-grid__coordinate" aria-hidden="false">
                      {cell.row}.{cell.column}
                    </span>
                    {icon && <span className="honeycomb-grid__icon" aria-hidden="true">{icon}</span>}
                    {title && <strong>{title}</strong>}
                    {subtitle && <small>{subtitle}</small>}
                  </div>
                </foreignObject>
              </Hexagon>
            );
          })}
        </Layout>
      </HexGrid>
    </div>
  );
}
