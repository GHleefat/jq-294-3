import { useGameStore } from "../store/gameStore";
import { SERVICE_DATA } from "../utils/petData";
import { calculateSatisfaction } from "../utils/gameLogic";
import { X } from "lucide-react";

export default function SettlementPopup() {
  const settlement = useGameStore((s) => s.settlement);
  const dismissSettlement = useGameStore((s) => s.dismissSettlement);

  if (!settlement) return null;

  const sat = calculateSatisfaction(settlement.pet.patienceCurrent / settlement.pet.patienceMax);
  const serviceInfo = SERVICE_DATA[settlement.service];

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 shadow-2xl border-2 border-orange-200 max-w-sm w-full mx-4 animate-bounce-in">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-orange-800">🎉 服务完成</h3>
          <button
            onClick={dismissSettlement}
            className="p-1 hover:bg-orange-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-orange-400" />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4 p-3 bg-orange-50 rounded-2xl">
          <span className="text-4xl">{settlement.pet.emoji}</span>
          <div>
            <div className="font-bold text-orange-900">{settlement.pet.name}</div>
            <div className="text-sm text-orange-500">
              {serviceInfo.emoji} {serviceInfo.name}
            </div>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between p-2 bg-amber-50 rounded-xl">
            <span className="text-sm text-amber-700">服务收入</span>
            <span className="font-bold text-amber-800">+{settlement.coins} 💰</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-yellow-50 rounded-xl">
            <span className="text-sm text-yellow-700">满意度</span>
            <span className="font-bold text-yellow-800">
              {sat.emoji} {sat.label}
            </span>
          </div>
          <div
            className={`flex items-center justify-between p-2 rounded-xl ${
              settlement.reputationChange > 0 ? "bg-emerald-50" : "bg-red-50"
            }`}
          >
            <span className={`text-sm ${settlement.reputationChange > 0 ? "text-emerald-700" : "text-red-700"}`}>
              口碑变化
            </span>
            <span
              className={`font-bold ${settlement.reputationChange > 0 ? "text-emerald-800" : "text-red-800"}`}
            >
              {settlement.reputationChange > 0 ? "+" : ""}
              {settlement.reputationChange} ⭐
            </span>
          </div>
        </div>

        <button
          onClick={dismissSettlement}
          className="w-full py-3 bg-gradient-to-r from-orange-400 to-amber-400 hover:from-orange-500 hover:to-amber-500 text-white rounded-2xl font-bold text-lg transition-all hover:scale-[1.02] shadow-md"
        >
          收下 💰
        </button>
      </div>
    </div>
  );
}
