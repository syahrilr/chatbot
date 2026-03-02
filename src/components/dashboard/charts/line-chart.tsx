'use client'

import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'

// ── Tooltip ────────────────────────────────────────────────────────────
interface TooltipProps {
  active?:  boolean
  payload?: { name: string; value: number; color: string; dataKey: string }[]
  label?:   string
}

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2.5 shadow-xl text-xs min-w-35">
      {label && (
        <p className="font-semibold text-foreground mb-2 pb-1.5 border-b border-border">{label}</p>
      )}
      {payload.map(entry => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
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

// ── Custom Dot ─────────────────────────────────────────────────────────
function CustomDot(props: any) {
  const { cx, cy, stroke, r = 4 } = props
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 3} fill={stroke} opacity={0.15} />
      <circle cx={cx} cy={cy} r={r} fill={stroke} stroke="hsl(var(--background))" strokeWidth={2} />
    </g>
  )
}

// ────────────────────────────────────────────────────────────────────────
// LINE DEF
// ────────────────────────────────────────────────────────────────────────
export interface LineDef {
  key:      string
  label:    string
  color:    string
  yAxisId?: 'left' | 'right'
  dashed?:  boolean
}

// ────────────────────────────────────────────────────────────────────────
// LINE CHART
// ────────────────────────────────────────────────────────────────────────
interface LineChartProps {
  data:         Record<string, any>[]
  xKey:         string
  lines:        LineDef[]
  height?:      number
  yAxisRight?:  boolean
  /** Optional horizontal reference line (e.g. target value) */
  refLine?:     { value: number; label: string; color?: string }
}

export function LineChart({
  data,
  xKey,
  lines,
  height = 260,
  yAxisRight = false,
  refLine,
}: LineChartProps) {
  const hasRight = yAxisRight && lines.some(l => l.yAxisId === 'right')

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart
        data={data}
        margin={{ top: 8, right: hasRight ? 40 : 8, left: 0, bottom: 8 }}
      >
        {/* Subtle grid */}
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(var(--border))"
          vertical={false}
          opacity={0.6}
        />

        <XAxis
          dataKey={xKey}
          tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={{ stroke: 'hsl(var(--border))', strokeOpacity: 0.4 }}
          interval="preserveStartEnd"
          minTickGap={32}
        />

        {/* Left Y axis */}
        <YAxis
          yAxisId="left"
          orientation="left"
          tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={false}
          width={44}
          tickFormatter={v =>
            v >= 1_000_000 ? `${(v/1_000_000).toFixed(1)}M`
            : v >= 1_000 ? `${(v/1_000).toFixed(0)}K`
            : v
          }
        />

        {/* Optional right Y axis */}
        {hasRight && (
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-mono)' }}
            tickLine={false}
            axisLine={false}
            width={36}
          />
        )}

        <Tooltip content={<ChartTooltip />} />

        {lines.length > 1 && (
          <Legend
            wrapperStyle={{
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              paddingTop: 10,
              color: 'hsl(var(--muted-foreground))',
            }}
            iconType="circle"
            iconSize={6}
          />
        )}

        {/* Reference line */}
        {refLine && (
          <ReferenceLine
            yAxisId="left"
            y={refLine.value}
            stroke={refLine.color ?? '#ef4444'}
            strokeDasharray="5 3"
            strokeWidth={1.5}
            label={{
              value: refLine.label,
              position: 'insideTopRight',
              fontSize: 9,
              fill: refLine.color ?? '#ef4444',
              fontFamily: 'var(--font-mono)',
            }}
          />
        )}

        {lines.map(line => (
          <Line
            key={line.key}
            type="monotone"
            dataKey={line.key}
            name={line.label}
            stroke={line.color}
            yAxisId={line.yAxisId ?? 'left'}
            strokeWidth={2.5}
            dot={<CustomDot />}
            activeDot={{ r: 6, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
            strokeDasharray={line.dashed ? '5 3' : undefined}
            connectNulls
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  )
}
