import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { formatCurrency } from '@/lib/utils'
import { revenueData, appointmentTrendData, serviceBreakdownData } from '@/data/mockData'

const customerGrowth = [
  { month: 'Jan', new: 42, returning: 108 },
  { month: 'Feb', new: 58, returning: 126 },
  { month: 'Mar', new: 35, returning: 112 },
  { month: 'Apr', new: 72, returning: 145 },
  { month: 'May', new: 88, returning: 162 },
  { month: 'Jun', new: 64, returning: 138 },
]

const staffPerformance = [
  { name: 'Kavitha R', appointments: 48, revenue: 86400 },
  { name: 'Sneha M', appointments: 36, revenue: 54000 },
  { name: 'Ramesh P', appointments: 29, revenue: 46400 },
]

const topServices = [
  { service: 'Deep Tissue Massage', count: 48, revenue: 86400 },
  { service: 'Aromatherapy', count: 36, revenue: 79200 },
  { service: 'Facial & Cleanup', count: 42, revenue: 50400 },
  { service: 'Hot Stone Therapy', count: 28, revenue: 70000 },
  { service: 'Manicure & Pedicure', count: 38, revenue: 57000 },
]

export function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-500 mt-0.5">Business insights and performance metrics</p>
      </div>

      {/* Summary tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue (YTD)', value: '₹5,74,000', sub: '+18% vs last year' },
          { label: 'Avg Order Value', value: '₹1,840', sub: '+6% vs last month' },
          { label: 'Customer Retention', value: '76%', sub: '+4pts vs last quarter' },
          { label: 'Booking Conversion', value: '68%', sub: 'of enquiries booked' },
        ].map(s => (
          <Card key={s.label}>
            <div className="px-4 py-3">
              <p className="text-xs text-slate-500">{s.label}</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{s.value}</p>
              <p className="text-xs text-emerald-600 mt-0.5">{s.sub}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Revenue + Customer Growth */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <p className="font-semibold text-slate-800">Revenue Trend</p>
            <p className="text-xs text-slate-500 mt-0.5">Monthly revenue vs expenses (₹)</p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="gr1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Legend />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#gr1)" name="Revenue" />
                <Area type="monotone" dataKey="expenses" stroke="#f97316" strokeWidth={2} fill="none" name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <p className="font-semibold text-slate-800">Customer Growth</p>
            <p className="text-xs text-slate-500 mt-0.5">New vs returning customers</p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={customerGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Legend />
                <Bar dataKey="new" fill="#6366f1" name="New" radius={[4, 4, 0, 0]} stackId="a" />
                <Bar dataKey="returning" fill="#a5b4fc" name="Returning" radius={[4, 4, 0, 0]} stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* Service breakdown + Weekly appointments */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <p className="font-semibold text-slate-800">Services Mix</p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={serviceBreakdownData} cx="50%" cy="50%" outerRadius={65} dataKey="value" strokeWidth={0}>
                  {serviceBreakdownData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {serviceBreakdownData.map(item => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                    <span className="text-slate-600">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-800">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <p className="font-semibold text-slate-800">Weekly Bookings</p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={appointmentTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="appointments" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} name="Appointments" />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <p className="font-semibold text-slate-800">Staff Performance</p>
          </CardHeader>
          <CardBody className="space-y-3 pt-3">
            {staffPerformance.map(s => (
              <div key={s.name}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">{s.name}</span>
                  <span className="text-slate-500">{s.appointments} appts · {formatCurrency(s.revenue)}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${(s.revenue / 90000) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Top services table */}
      <Card>
        <CardHeader>
          <p className="font-semibold text-slate-800">Top Services by Revenue</p>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Service', 'Bookings', 'Revenue', 'Avg. Value', 'Share'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topServices.map((s, i) => {
                const total = topServices.reduce((acc, x) => acc + x.revenue, 0)
                const share = ((s.revenue / total) * 100).toFixed(1)
                return (
                  <tr key={s.service} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 bg-indigo-100 text-indigo-600 rounded text-xs font-bold flex items-center justify-center">{i + 1}</span>
                        <span className="font-medium text-slate-800">{s.service}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-700">{s.count}</td>
                    <td className="px-5 py-3 font-semibold text-slate-900">{formatCurrency(s.revenue)}</td>
                    <td className="px-5 py-3 text-slate-600">{formatCurrency(Math.round(s.revenue / s.count))}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${share}%` }} />
                        </div>
                        <span className="text-xs text-slate-500 w-8 text-right">{share}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
