import { state, useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [creditAmount, setCreditAmount] = useState(100);
  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const json = await res.json();
      if (json.success) {
        setData(json);
      } else {
        setErrorMessage(json.message || "Failed to load admin stats");
      }
    } catch (e) {
      setErrorMessage(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleAdjustCredits = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const res = await fetch("/api/admin/adjust-credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: selectedUser._id,
          amount: Number(creditAmount),
          reason,
        }),
      });
      const result = await res.json();
      if (result.success) {
        setSelectedUser(null);
        setReason("");
        fetchStats();
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 p-8 flex items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-cyan-400 text-2xl mr-2">sync</span>
        Loading Admin Panel...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-cyan-400">admin_panel_settings</span>
            Delve Admin Control Center
          </h1>
          <p className="text-xs text-slate-400">Manage users, manual credit adjustments, and view system metrics.</p>
        </div>
        <Link to="/studio" className="bg-slate-900 border border-slate-800 text-xs px-3.5 py-2 rounded-lg hover:border-cyan-500 transition">
          Return to Studio
        </Link>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-950/50 border border-red-800 rounded-xl text-red-300 text-xs">
          {errorMessage} - Ensure your user has role: 'admin' in the database.
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <span className="text-xs text-slate-400 uppercase font-semibold">Total Users</span>
          <div className="text-3xl font-extrabold text-white mt-1">{data?.stats?.totalUsers || 0}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <span className="text-xs text-slate-400 uppercase font-semibold">Total Research Jobs</span>
          <div className="text-3xl font-extrabold text-cyan-400 mt-1">{data?.stats?.totalJobs || 0}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <span className="text-xs text-slate-400 uppercase font-semibold">Credits Purchased (Revenue)</span>
          <div className="text-3xl font-extrabold text-emerald-400 mt-1">{data?.stats?.totalRechargedCredits || 0}</div>
        </div>
      </div>

      {/* User Management Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold">User Accounts</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Credits</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data?.users?.map((u) => (
                <tr key={u._id} className="hover:bg-slate-950/40">
                  <td className="py-3 px-4 font-semibold text-white">{u.displayName}</td>
                  <td className="py-3 px-4 text-slate-400">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${u.role === 'admin' ? 'bg-purple-950 text-purple-300 border border-purple-800' : 'bg-slate-800 text-slate-300'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-amber-400">{u.creditBalance}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="bg-cyan-600/20 text-cyan-300 border border-cyan-500/40 px-2.5 py-1 rounded text-[11px] hover:bg-cyan-600 hover:text-white transition"
                    >
                      Adjust Credits
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Credit Adjustment Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-base font-bold text-white">Adjust Credits: {selectedUser.displayName}</h3>
            <form onSubmit={handleAdjustCredits} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Amount (+ to add, - to deduct)</label>
                <input
                  type="number"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Reason / Note</label>
                <input
                  type="text"
                  placeholder="e.g. Loyalty grant or refund"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-2 rounded-lg text-xs font-semibold">
                  Confirm
                </button>
                <button type="button" onClick={() => setSelectedUser(null)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-xs">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
