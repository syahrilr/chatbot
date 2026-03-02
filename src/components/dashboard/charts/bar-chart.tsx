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

const AXIS_COLOR = '#94a3b8'
const GRID_COLOR = '#e2e8f0'

// ── Shared Custom Tooltip ─────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 12,
      padding: '10px 14px', boxShadow: '0 8px 24px -4px rgba(0,0,0,0.12)',
      minWidth: 148, fontSize: 12,
    }}>
      <p style={{ color: 'var(--muted-foreground)', marginBottom: 8, fontWeight: 600 }}>{label}</p>
      {payload.map((item: any, i: number) => (
        <div key={i} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 16, marginTop: i > 0 ? 4 : 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              width: 8, height: 8, borderRadius: 2,
              backgroundColor: item.fill ?? item.color, display: 'inline-block',
            }} />
            <span style={{ color: 'var(--muted-foreground)' }}>{item.name}</span>
          </div>
          <span style={{ color: 'var(--foreground)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
            {typeof item.value === 'number' ? item.value.toLocaleString('id-ID') : item.value}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── Bar Chart ─────────────────────────────────────────────────
interface DataBar { key: string; label: string; color: string }
interface BarChartProps {
  data:          Record<string, unknown>[]
  bars:          DataBar[]
  xKey:          string
  height?:       number
  stacked?:      boolean
  tickFormat?:   (v: unknown) => string
  colorByValue?: string
}

export function BarChart({
  data, bars, xKey, height = 280, stacked, tickFormat, colorByValue,
}: BarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReBarChart
        data={data}
        // ✅ FIX: bottom ≥ 32 gives X-axis labels room — was 0 before, causing clipping
        margin={{ top: 8, right: 16, bottom: 32, left: 0 }}
        barGap={4}
        barCategoryGap="30%"
      >
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} opacity={0.45} />

        <XAxis
          dataKey={xKey}
          tick={{ fill: AXIS_COLOR, fontSize: 11, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={{ stroke: GRID_COLOR }}
          tickFormatter={tickFormat}
          interval={0}
          dy={6}         // shift label down 6px from tick
        />

        <YAxis
          tick={{ fill: AXIS_COLOR, fontSize: 10, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={false}
          width={44}
        />

        <Tooltip cursor={{ fill: 'var(--muted)', opacity: 0.2 }} content={<CustomTooltip />} />

        {bars.length > 1 && (
          <Legend wrapperStyle={{
            fontSize: 11, fontFamily: 'var(--font-mono)', color: AXIS_COLOR, paddingTop: 10,
          }} />
        )}

        {bars.map((b) => (
          <Bar
            key={b.key}
            dataKey={b.key}
            name={b.label}
            fill={b.color || '#10b981'}
            radius={[5, 5, 0, 0]}
            stackId={stacked ? 'a' : undefined}
            maxBarSize={56}
            isAnimationActive
            animationDuration={400}
            animationBegin={0}
          >
            {colorByValue === b.key &&
              data.map((entry, idx) => {
                const v    = Number(entry[colorByValue] ?? 0)
                const fill = v >= 2.5 ? '#10b981' : v >= 2.0 ? '#f59e0b' : '#ef4444'
                return <Cell key={idx} fill={fill} />
              })}
          </Bar>
        ))}
      </ReBarChart>
    </ResponsiveContainer>
  )
}

// ── Donut Chart ───────────────────────────────────────────────
interface DonutSlice { name: string; value: number; color: string }
interface DonutChartProps {
  data:        DonutSlice[]
  height?:     number
  innerLabel?: string
  innerSub?:   string
  showLegend?: boolean
}

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props
  return (
    <g>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 7}
        startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} startAngle={startAngle} endAngle={endAngle}
        innerRadius={innerRadius - 3} outerRadius={innerRadius} fill={fill} fillOpacity={0.22} />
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
          cx="50%" cy="50%"
          innerRadius={62} outerRadius={84}
          paddingAngle={3}
          dataKey="value"
          activeIndex={activeIdx}
          activeShape={renderActiveShape}
          onMouseEnter={(_, idx) => setActiveIdx(idx)}
          onMouseLeave={() => setActiveIdx(undefined)}
          isAnimationActive
          stroke="none"
        >
          {data.map((entry, idx) => (
            <Cell key={`cell-${idx}`} fill={entry.color} strokeWidth={0} style={{ outline: 'none' }} />
          ))}
        </Pie>

        <Tooltip content={<CustomTooltip />} />

        {showLegend && (
          <Legend layout="vertical" align="right" verticalAlign="middle"
            iconType="circle" iconSize={8}
            wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: AXIS_COLOR }} />
        )}

        {innerLabel && (
          <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
            <tspan x="50%" dy="-0.5em" fill="var(--foreground)" fontSize={20} fontWeight="800"
              style={{ fontFamily: 'var(--font-display)' }}>
              {innerLabel}
            </tspan>
            {innerSub && (
              <tspan x="50%" dy="1.6em" fill={AXIS_COLOR} fontSize={10}
                style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'var(--font-mono)' }}>
                {innerSub}
              </tspan>
            )}
          </text>
        )}
      </PieChart>
    </ResponsiveContainer>
  )
}
