'use client'

import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ResponsiveContainer,
  PieChart,
  Pie,
  Sector,
} from 'recharts'
import { useState } from 'react'

// ── Custom Tooltip untuk Bar Chart & Donut Chart ────────────────
const CustomTooltip = ({ active, payload, label, suffix = '' }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0]
    return (
      <div className="bg-white/95 border border-slate-200 shadow-xl rounded-xl p-3 text-xs backdrop-blur-md z-50">
        <div className="font-semibold text-slate-700 mb-1">
          {data.name}
        </div>
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: data.fill }}
          />
          <span className="font-mono text-slate-600 font-medium">
            {typeof data.value === 'number' ? data.value.toLocaleString('id-ID') : data.value}
            {suffix}
          </span>
        </div>
      </div>
    )
  }
  return null
}

// ── Bar Chart ────────────────────────────────────────────────
interface DataBar {
  key:    string
  label:  string
  color:  string
}

interface BarChartProps {
  data:         Record<string, unknown>[]
  bars:         DataBar[]
  xKey:         string
  height?:      number
  stacked?:     boolean
  tickFormat?:  (v: unknown) => string
  colorByValue?: string
}

export function BarChart({ data, bars, xKey, height = 200, stacked, tickFormat, colorByValue }: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={{ stroke: '#e2e8f0' }}
          tickFormatter={tickFormat}
        />
        <YAxis
          tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
        {bars.length > 1 && (
          <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: '#64748b', paddingTop: '10px' }} />
        )}
        {bars.map((b) => (
          <Bar
            key={b.key}
            dataKey={b.key}
            name={b.label}
            fill={b.color}
            radius={[4, 4, 0, 0]}
            stackId={stacked ? 'a' : undefined}
          >
            {colorByValue === b.key &&
              data.map((entry, idx) => {
                const v = Number(entry[colorByValue] ?? 0)
                const fill = v >= 2.5 ? '#22c55e' : v >= 2.0 ? '#f59e0b' : '#ef4444'
                return <Cell key={idx} fill={fill} />
              })}
          </Bar>
        ))}
      </ReBarChart>
    </ResponsiveContainer>
  )
}

// ── Donut Chart (Improved) ──────────────────────────────────
interface DonutSlice { name: string; value: number; color: string }

interface DonutChartProps {
  data:    DonutSlice[]
  height?: number
  innerLabel?: string
  innerSub?:   string
  showLegend?: boolean // Opsional: Matikan legend default jika sudah bikin custom
}

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props
  return (
    <g>
      <Sector
        cx={cx} cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 6} // Efek membesar saat hover
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx} cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={innerRadius - 2}
        outerRadius={innerRadius}
        fill={fill}
        fillOpacity={0.2} // Efek glow di dalam
      />
    </g>
  )
}

export function DonutChart({ data, height = 200, innerLabel, innerSub, showLegend = false }: DonutChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | undefined>()

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={65} // Dibuat lebih tipis agar elegan
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
          activeIndex={activeIdx}
          activeShape={renderActiveShape}
          onMouseEnter={(_, idx) => setActiveIdx(idx)}
          onMouseLeave={() => setActiveIdx(undefined)}
          isAnimationActive={true}
        >
          {data.map((entry, idx) => (
            <Cell
              key={`cell-${idx}`}
              fill={entry.color}
              strokeWidth={0}
              style={{ outline: 'none' }} // Hilangkan outline biru saat klik
            />
          ))}
        </Pie>

        {/* Gunakan Custom Tooltip yang bersih */}
        <Tooltip content={<CustomTooltip suffix=" Kg" />} />

        {showLegend && (
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: '#64748b' }}
          />
        )}

        {/* Label Tengah */}
        {innerLabel && (
          <text x="50%" y="48%" textAnchor="middle" dominantBaseline="central">
            <tspan x="50%" dy="0" className="fill-slate-700 text-xl font-bold font-display tracking-tight">
              {innerLabel}
            </tspan>
            {innerSub && (
              <tspan x="50%" dy="18" className="fill-slate-400 text-[10px] font-mono uppercase tracking-widest">
                {innerSub}
              </tspan>
            )}
          </text>
        )}
      </PieChart>
    </ResponsiveContainer>
  )
}
