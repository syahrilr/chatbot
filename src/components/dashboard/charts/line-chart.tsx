'use client'

import {
  LineChart as ReLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface DataLine {
  key:    string
  label:  string
  color:  string
  dashed?: boolean
  yAxisId?: string
}

interface LineChartProps {
  data:        Record<string, unknown>[]
  lines:       DataLine[]
  xKey:        string
  height?:     number
  yAxisRight?: boolean   // enable second Y axis
  tickFormat?: (v: unknown) => string
}

const TOOLTIP_STYLE = {
  background: '#141e15',
  border:     '1px solid #253527',
  borderRadius: 8,
  fontSize: 11,
  fontFamily: 'var(--font-mono)',
}

export function LineChart({ data, lines, xKey, height = 200, yAxisRight, tickFormat }: LineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReLineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2e1f" vertical={false} />
        <XAxis
          dataKey={xKey}
          tick={{ fill: '#6b8f6b', fontSize: 10, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={{ stroke: '#1e2e1f' }}
          tickFormatter={tickFormat}
        />
        <YAxis
          yAxisId="left"
          tick={{ fill: '#6b8f6b', fontSize: 10, fontFamily: 'var(--font-mono)' }}
          tickLine={false}
          axisLine={false}
        />
        {yAxisRight && (
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: '#6b8f6b', fontSize: 10, fontFamily: 'var(--font-mono)' }}
            tickLine={false}
            axisLine={false}
          />
        )}
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: '#a3c4a3' }} />
        {lines.map((l) => (
          <Line
            key={l.key}
            type="monotone"
            dataKey={l.key}
            name={l.label}
            stroke={l.color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: l.color }}
            strokeDasharray={l.dashed ? '5 3' : undefined}
            yAxisId={l.yAxisId ?? 'left'}
          />
        ))}
      </ReLineChart>
    </ResponsiveContainer>
  )
}
