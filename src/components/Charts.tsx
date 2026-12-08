import React, { useState } from 'react';
import { formatCompactRp, formatRp } from '../utils/format';

interface BarItem {
  label: string;
  value: number;
}

export const BarChart: React.FC<{ data: BarItem[]; hide?: boolean }> = ({ data, hide = false }) => {
  const [activeIndex, setActiveIndex] = useState<number>(data.length - 1);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-2 h-44 pt-8 pb-2 px-1">
        {data.map((item, idx) => {
          const pct = Math.max(8, Math.round((item.value / max) * 100));
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="flex-1 flex flex-col items-center gap-2 group focus:outline-none"
            >
              <div className="relative w-full flex justify-center items-end h-28">
                {isActive && (
                  <span className="absolute -top-7 px-2 py-0.5 rounded-md bg-blue-700 text-white text-[10px] font-semibold whitespace-nowrap shadow-sm">
                    {hide ? '••••' : formatCompactRp(item.value)}
                  </span>
                )}
                <div
                  style={{ height: `${pct}%` }}
                  className={`w-full max-w-[28px] rounded-t-xl transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-t from-blue-700 to-sky-400 shadow-md shadow-blue-500/25'
                      : 'bg-blue-100 dark:bg-slate-700/80 group-hover:bg-blue-200 dark:group-hover:bg-slate-600'
                  }`}
                />
              </div>
              <span
                className={`text-[11px] font-medium ${
                  isActive ? 'text-blue-700 dark:text-sky-400 font-bold' : 'text-slate-400'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export const DonutChart: React.FC<{
  slices: DonutSlice[];
  centerLabel: string;
  centerValue: string;
}> = ({ slices, centerLabel, centerValue }) => {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-100 dark:text-slate-800"
        />
        {total > 0 &&
          slices.map((slice) => {
            const fraction = slice.value / total;
            const dashArray = `${fraction * circumference} ${circumference}`;
            const dashOffset = -cumulative * circumference;
            cumulative += fraction;

            return (
              <circle
                key={slice.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={slice.color}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <span className="text-[11px] font-semibold text-slate-900 dark:text-white leading-tight truncate max-w-[92px]">
          {centerValue}
        </span>
        <span className="text-[10px] text-slate-400 mt-0.5">{centerLabel}</span>
      </div>
    </div>
  );
};

export const AreaChart: React.FC<{ points: number[]; labels: string[]; hide?: boolean }> = ({
  points,
  labels,
  hide = false,
}) => {
  const width = 320;
  const height = 120;
  const padX = 12;
  const padY = 16;

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  const coords = points.map((val, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * (width - padX * 2);
    const y = height - padY - ((val - min) / range) * (height - padY * 2);
    return { x, y, val };
  });

  const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;
  const last = coords[coords.length - 1];

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32 overflow-visible">
        <defs>
          <linearGradient id="areaBlueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B57D0" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0B57D0" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#areaBlueGrad)" />
        <path d={linePath} fill="none" stroke="#0B57D0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={last.x} cy={last.y} r="5" fill="#0B57D0" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
      <div className="flex justify-between text-[10px] text-slate-400 px-1 mt-1">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
      {!hide && (
        <p className="sr-only">Nilai terakhir: {formatRp(points[points.length - 1])}</p>
      )}
    </div>
  );
};

export const HealthGauge: React.FC<{ score: number }> = ({ score }) => {
  const size = 68;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#FFFFFF"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-sm font-extrabold text-white">{score}%</span>
    </div>
  );
};
