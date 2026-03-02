'use client'

import {
  LineChart as ReLineChart,
  AreaChart as ReAreaChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'

const AXIS_COLOR = '#94a3b8'
const GRID_COLOR = '#e2e8f0'

interface DataLine {
  key:      string
  label:    string
  color:    string
  dashed?:  boolean
  yAxisId?: string
}

interface LineChartProps {
  data:        Record<string, unknown>[]
  lines:       DataLine[]
  xKey:        string
  height?:     number
  yAxisRight?: boolean
  tickFormat?: (v: unknown) => string
  refLine?:    { value: number; label: string; color: string }
}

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
              width: 10, height: 3, borderRadius: 2,
              backgroundColor: item.color, display: 'inline-block',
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

export function LineChart({ data, lines, xKey, height = 280, yAxisRight, tickFormat, refLine }: LineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReLineChart
        data={data}
        // ✅ FIX: bottom ≥ 32 prevents X-axis label clipping; right = 48 gives right-axis labels room
        margin={{ top: 8, right: yAxisRight ? 52 : 16, bottom: 32, left: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} opacity={0.45} />

        <XAxis
          dataKey={xKey}
          tick={{ fill: AXIS_COLOR, fontSize: 11, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={{ stroke: GRID_COLOR }}
          tickFormatter={tickFormat}
          dy={6}         // shift label down from the axis line
        />

        <YAxis
          yAxisId="left"
          tick={{ fill: AXIS_COLOR, fontSize: 10, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={false}
          width={44}
        />

        {yAxisRight && (
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: AXIS_COLOR, fontSize: 10, fontFamily: 'var(--font-mono)' }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
        )}

        <Tooltip content={<CustomTooltip />} />

        <Legend wrapperStyle={{
          fontSize: 11, fontFamily: 'var(--font-mono)', color: AXIS_COLOR, paddingTop: 10,
        }} />

        {lines.map((l) => (
          <Line
            key={l.key}
            type="monotone"
            dataKey={l.key}
            name={l.label}
            stroke={l.color}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: l.color, stroke: 'var(--background)', strokeWidth: 2 }}
            strokeDasharray={l.dashed ? '6 3' : undefined}
            yAxisId={l.yAxisId ?? 'left'}
          />
        ))}

        {refLine && (
          <ReferenceLine
            yAxisId="left"
            y={refLine.value}
            stroke={refLine.color}
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{
              value: refLine.label,
              position: 'insideTopRight',
              fill: refLine.color,
              fontSize: 10,
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              dy: -6,
            }}
          />
        )}
      </ReLineChart>
    </ResponsiveContainer>
  )
}

interface AreaChartProps {
  data:         Record<string, unknown>[]
  areas:        DataLine[]
  xKey:         string
  height?:      number
  tickFormat?:  (v: unknown) => string
  refLine?:     { value: number; label: string; color: string }
  fillOpacity?: number
}

export function AreaChart({
  data, areas, xKey, height = 280, tickFormat, refLine, fillOpacity = 0.15,
}: AreaChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReAreaChart data={data} margin={{ top: 8, right: 16, bottom: 32, left: 0 }}>

        {/* Gradient defs — one per area */}
        <defs>
          {areas.map((a) => (
            <linearGradient key={a.key} id={`grad-${a.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor={a.color} stopOpacity={fillOpacity * 2} />
              <stop offset="100%" stopColor={a.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>

        <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} opacity={0.45} />

        <XAxis
          dataKey={xKey}
          tick={{ fill: AXIS_COLOR, fontSize: 11, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={{ stroke: GRID_COLOR }}
          tickFormatter={tickFormat}
          dy={6}
        />

        <YAxis
          tick={{ fill: AXIS_COLOR, fontSize: 10, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={false}
          width={44}
        />

        <Tooltip content={<CustomTooltip />} />

        {areas.length > 1 && (
          <Legend wrapperStyle={{
            fontSize: 11, fontFamily: 'var(--font-mono)', color: AXIS_COLOR, paddingTop: 10,
          }} />
        )}

        {areas.map((a) => (
          <Area
            key={a.key}
            type="monotone"
            dataKey={a.key}
            name={a.label}
            stroke={a.color}
            strokeWidth={2.5}
            fill={`url(#grad-${a.key})`}
            dot={false}
            activeDot={{ r: 5, fill: a.color, stroke: 'var(--background)', strokeWidth: 2 }}
          />
        ))}

        {refLine && (
          <ReferenceLine
            y={refLine.value}
            stroke={refLine.color}
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{
              value: refLine.label,
              position: 'insideTopRight',
              fill: refLine.color,
              fontSize: 10,
              fontFamily: 'var(--font-mono)',
              fontWeight: 600,
              dy: -6,
            }}
          />
        )}
      </ReAreaChart>
    </ResponsiveContainer>
  )
}
