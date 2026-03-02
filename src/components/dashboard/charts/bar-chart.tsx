'use client'

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Label,
} from 'recharts'
import { useTheme } from 'next-themes'

// ── Shared tooltip style ────────────────────────────────────────────────
interface TooltipProps {
  active?: boolean
  payload?: { name: string; value: number; color: string }[]
  label?: string
}

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 shadow-xl text-xs min-w-30">
      {label && (
        <p className="font-semibold text-foreground mb-1.5 border-b border-border pb-1.5">{label}</p>
      )}
      {payload.map(entry => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="text-muted-foreground">{entry.name}</span>
          </div>
          <span className="font-mono font-bold text-foreground">
            {typeof entry.value === 'number'
              ? entry.value.toLocaleString('id-ID', { maximumFractionDigits: 2 })
              : entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

// ── AXIS TICK ─────────────────────────────────────────────────────────
function AxisTick({ x, y, payload, angle = 0 }: any) {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0} y={0}
        dy={angle !== 0 ? -4 : 4}
        textAnchor={angle !== 0 ? 'end' : 'middle'}
        fill="hsl(var(--muted-foreground))"
        fontSize={10}
        fontFamily="var(--font-mono, monospace)"
        transform={angle ? `rotate(${angle})` : undefined}
      >
        {payload.value}
      </text>
    </g>
  )
}

// ────────────────────────────────────────────────────────────────────────
// BAR CHART
// ────────────────────────────────────────────────────────────────────────
interface BarDef {
  key:    string
  label:  string
  color:  string
  radius?: number
}

interface BarChartProps {
  data:     Record<string, any>[]
  xKey:     string
  bars:     BarDef[]
  height?:  number
  /** Rotate X-axis labels if data is dense */
  rotateX?: boolean
}

export function BarChart({ data, xKey, bars, height = 260, rotateX = false }: BarChartProps) {
  // Auto-rotate when there are many items
  const shouldRotate = rotateX || data.length > 6

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart
        data={data}
        margin={{ top: 4, right: 8, left: 0, bottom: shouldRotate ? 32 : 8 }}
        barCategoryGap="30%"
        barGap={4}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(var(--border))"
          vertical={false}
          opacity={0.6}
        />
        <XAxis
          dataKey={xKey}
          tick={shouldRotate
            ? (props) => <AxisTick {...props} angle={-35} />
            : { fontSize: 10, fill: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={{ stroke: 'hsl(var(--border))', strokeOpacity: 0.5 }}
          interval={0}
        />
        <YAxis
          tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={false}
          width={44}
          tickFormatter={v =>
            v >= 1_000_000 ? `${(v/1_000_000).toFixed(1)}M`
            : v >= 1_000 ? `${(v/1_000).toFixed(0)}K`
            : v.toLocaleString('id-ID')
          }
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.5 }} />
        {bars.length > 1 && (
          <Legend
            wrapperStyle={{
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              paddingTop: 12,
              color: 'hsl(var(--muted-foreground))',
            }}
            iconType="square"
            iconSize={8}
          />
        )}
        {bars.map(bar => (
          <Bar
            key={bar.key}
            dataKey={bar.key}
            name={bar.label}
            fill={bar.color}
            radius={[bar.radius ?? 4, bar.radius ?? 4, 0, 0]}
            maxBarSize={48}
          />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}

// ────────────────────────────────────────────────────────────────────────
// DONUT CHART
// ────────────────────────────────────────────────────────────────────────
interface DonutItem {
  name:  string
  value: number
  color: string
}

interface DonutChartProps {
  data:       DonutItem[]
  height?:    number
  innerLabel: string
  innerSub?:  string
}

export function DonutChart({ data, height = 200, innerLabel, innerSub }: DonutChartProps) {
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius="60%"
          outerRadius="82%"
          paddingAngle={data.length > 1 ? 2 : 0}
          dataKey="value"
          startAngle={90}
          endAngle={-270}
          strokeWidth={0}
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} opacity={0.9} />
          ))}
          <Label
            content={({ viewBox }) => {
              if (!viewBox || !('cx' in viewBox) || !('cy' in viewBox)) return null
              const { cx, cy } = viewBox as { cx: number; cy: number }
              return (
                <g>
                  <text
                    x={cx} y={cy - 6}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="hsl(var(--foreground))"
                    fontSize={18}
                    fontWeight={800}
                    fontFamily="var(--font-heading, sans-serif)"
                  >
                    {innerLabel}
                  </text>
                  {innerSub && (
                    <text
                      x={cx} y={cy + 14}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="hsl(var(--muted-foreground))"
                      fontSize={10}
                      fontFamily="var(--font-mono, monospace)"
                      fontWeight={500}
                    >
                      {innerSub}
                    </text>
                  )}
                </g>
              )
            }}
          />
        </Pie>
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const d = payload[0]

            // FIX: Validasi d.value menjadi number
            const val = typeof d.value === 'number' ? d.value : 0
            const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0'

            return (
              <div className="rounded-xl border border-border bg-popover px-3 py-2 shadow-xl text-xs">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.payload.color }} />
                  <span className="font-semibold text-foreground">{d.name}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Nilai</span>
                  <span className="font-mono font-bold text-foreground">
                    {val.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Share</span>
                  <span className="font-mono font-bold text-foreground">{pct}%</span>
                </div>
              </div>
            )
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
