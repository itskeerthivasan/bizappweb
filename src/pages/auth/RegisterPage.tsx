import { Link } from 'react-router-dom'
import { Zap, Shield, Mail } from 'lucide-react'

export function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-500 rounded-2xl mb-4 shadow-xl shadow-indigo-500/40">
          <Zap className="w-6 h-6 text-white" strokeWidth={2.5} />
        </div>
        <h1 className="text-2xl font-bold text-white mb-1">BizFlow</h1>
        <p className="text-slate-400 text-sm mb-8">Smart Business Management Platform</p>

        <div className="bg-white rounded-2xl shadow-2xl shadow-black/40 p-8">
          <div className="w-12 h-12 mx-auto mb-4 bg-purple-100 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-purple-600" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 mb-2">Accounts by Invitation</h2>
          <p className="text-sm text-slate-500 mb-6">
            BizFlow accounts are created by the platform administrator. Self-registration is not available.
          </p>
          <div className="bg-indigo-50 rounded-xl px-4 py-3 mb-6 flex items-start gap-3 text-left">
            <Mail className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-indigo-700">
              <p className="font-semibold mb-0.5">Get in touch</p>
              <p>Contact your BizFlow administrator or reach out to <span className="font-mono font-medium">support@bizflow.in</span> to request access.</p>
            </div>
          </div>
          <Link to="/login"
            className="block w-full h-10 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl flex items-center justify-center transition-colors">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  )
}
