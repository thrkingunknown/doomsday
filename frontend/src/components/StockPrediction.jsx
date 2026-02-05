import React, { useState, useEffect } from "react";
import { TrendingUp, Package, AlertTriangle, RefreshCw } from "lucide-react";

export default function StockPrediction() {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPredictions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/predict-stock");
      if (!response.ok) {
        throw new Error("Failed to fetch predictions");
      }
      const data = await response.json();
      setPredictions(data);
    } catch (err) {
      console.error("Error loading predictions:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-600">
            <TrendingUp size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">
              Pharmacy Stock Prediction
            </h3>
            <p className="text-xs text-slate-500">
              AI-driven next month order recommendations
            </p>
          </div>
        </div>
        <button
          onClick={fetchPredictions}
          disabled={loading}
          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors disabled:opacity-50"
          title="Refresh Predictions"
        >
          <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 flex items-center gap-2">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      {loading && !predictions.length ? (
        <div className="text-center py-10 text-slate-500">
          Loading predictions...
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Medicine</th>
                <th className="px-4 py-3">3-Mo Avg</th>
                <th className="px-4 py-3 rounded-tr-lg">Recommended Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {predictions.map((item, index) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800 flex items-center gap-2">
                    <Package size={16} className="text-slate-400" />
                    {item.Medicine}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.Historical_Avg_3Mo}
                  </td>
                  <td className="px-4 py-3 font-bold text-blue-600">
                    {item.Recommended_Order_Qty} units
                  </td>
                </tr>
              ))}
              {!loading && predictions.length === 0 && (
                <tr>
                  <td
                    colSpan="3"
                    className="px-4 py-8 text-center text-slate-400"
                  >
                    No predictions available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
