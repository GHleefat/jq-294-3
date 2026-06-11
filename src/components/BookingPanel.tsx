import { useGameStore } from "../store/gameStore";
import { SERVICE_DATA, TIME_SLOTS, Booking } from "../utils/petData";
import {
  Calendar,
  Clock,
  X,
  Plus,
  Crown,
  Pill,
  ChevronLeft,
  ChevronRight,
  Sun,
} from "lucide-react";
import { useState } from "react";
import PetCard from "./PetCard";
import { generateRandomBooking } from "../utils/gameLogic";

export default function BookingPanel() {
  const showBookingPanel = useGameStore((s) => s.showBookingPanel);
  const toggleBookingPanel = useGameStore((s) => s.toggleBookingPanel);
  const bookings = useGameStore((s) => s.bookings);
  const bookingDay = useGameStore((s) => s.bookingDay);
  const setBookingDay = useGameStore((s) => s.setBookingDay);
  const stations = useGameStore((s) => s.stations);
  const generateRandomBookings = useGameStore((s) => s.generateRandomBookings);
  const removeBooking = useGameStore((s) => s.removeBooking);
  const checkInBooking = useGameStore((s) => s.checkInBooking);
  const currentTimeSlot = useGameStore((s) => s.currentTimeSlot);
  const advanceTimeSlot = useGameStore((s) => s.advanceTimeSlot);
  const queue = useGameStore((s) => s.queue);
  const maxQueueSize = useGameStore((s) => s.maxQueueSize);
  const addBooking = useGameStore((s) => s.addBooking);
  const startNewDay = useGameStore((s) => s.startNewDay);

  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  const dayBookings = bookings.filter((b) => b.day === bookingDay);

  const getBookingsForSlot = (slotId: number): Booking[] => {
    return dayBookings.filter((b) => b.timeSlot === slotId && !b.isCheckedIn);
  };

  const isSlotAvailable = (slotId: number): boolean => {
    return getBookingsForSlot(slotId).length < stations.length;
  };

  const todayStats = {
    total: bookings.filter((b) => b.day === "today").length,
    checkedIn: bookings.filter((b) => b.day === "today" && b.isCheckedIn)
      .length,
    pending: bookings.filter((b) => b.day === "today" && !b.isCheckedIn).length,
  };

  const tomorrowStats = {
    total: bookings.filter((b) => b.day === "tomorrow").length,
    checkedIn: bookings.filter((b) => b.day === "tomorrow" && b.isCheckedIn)
      .length,
    pending: bookings.filter((b) => b.day === "tomorrow" && !b.isCheckedIn)
      .length,
  };

  if (!showBookingPanel) {
    return (
      <button
        onClick={toggleBookingPanel}
        className="fixed right-4 top-20 z-40 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 font-bold"
      >
        <Calendar className="w-5 h-5" />
        <span>预约排班</span>
        {bookings.filter((b) => !b.isCheckedIn).length > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {bookings.filter((b) => !b.isCheckedIn).length}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[80vh] bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6" />
            <h2 className="text-xl font-bold">预约排班管理</h2>
          </div>
          <button
            onClick={toggleBookingPanel}
            className="p-1.5 hover:bg-white/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-purple-200">
          <button
            onClick={() => setBookingDay("today")}
            className={`flex-1 py-3 font-bold transition-colors relative ${
              bookingDay === "today"
                ? "text-purple-600 bg-white"
                : "text-gray-400 hover:text-gray-600 bg-gray-50"
            }`}
          >
            今日预约
            <span className="ml-2 text-sm font-normal">
              ({todayStats.pending}/{stations.length * TIME_SLOTS.length})
            </span>
            {bookingDay === "today" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500" />
            )}
          </button>
          <div className="w-px bg-purple-200" />
          <button
            onClick={() => setBookingDay("tomorrow")}
            className={`flex-1 py-3 font-bold transition-colors relative ${
              bookingDay === "tomorrow"
                ? "text-purple-600 bg-white"
                : "text-gray-400 hover:text-gray-600 bg-gray-50"
            }`}
          >
            明日预约
            <span className="ml-2 text-sm font-normal">
              ({tomorrowStats.pending}/{stations.length * TIME_SLOTS.length})
            </span>
            {bookingDay === "tomorrow" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500" />
            )}
          </button>
        </div>

        {bookingDay === "today" && (
          <div className="flex items-center justify-between px-6 py-3 bg-amber-50 border-b border-amber-200">
            <div className="flex items-center gap-2 text-amber-700">
              <Clock className="w-4 h-4" />
              <span className="text-sm font-medium">
                当前时段: {TIME_SLOTS[currentTimeSlot]?.label || "已结束"}
              </span>
            </div>
            <button
              onClick={advanceTimeSlot}
              disabled={currentTimeSlot >= TIME_SLOTS.length - 1}
              className="flex items-center gap-1 px-3 py-1.5 bg-amber-400 hover:bg-amber-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-bold transition-colors"
            >
              下一时段
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-3">
            {TIME_SLOTS.map((slot) => {
              const slotBookings = getBookingsForSlot(slot.id);
              const available = isSlotAvailable(slot.id);
              const isPast =
                bookingDay === "today" && slot.id < currentTimeSlot;
              const isCurrent =
                bookingDay === "today" && slot.id === currentTimeSlot;

              return (
                <div
                  key={slot.id}
                  className={`rounded-xl border-2 overflow-hidden transition-all ${
                    isPast
                      ? "bg-gray-100 border-gray-200 opacity-60"
                      : isCurrent
                        ? "bg-amber-50 border-amber-400 shadow-md"
                        : "bg-white border-purple-200 hover:border-purple-400"
                  }`}
                >
                  <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-purple-600" />
                      <span className="font-bold text-purple-800">
                        {slot.label}
                      </span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 bg-amber-400 text-white text-xs rounded-full font-bold animate-pulse">
                          进行中
                        </span>
                      )}
                      {isPast && (
                        <span className="px-2 py-0.5 bg-gray-400 text-white text-xs rounded-full font-bold">
                          已结束
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-purple-600 font-medium">
                        {slotBookings.length}/{stations.length} 位
                      </span>
                      {available && !isPast && (
                        <button
                          onClick={() => {
                            setSelectedSlot(
                              slot.id === selectedSlot ? null : slot.id,
                            );
                          }}
                          className="p-1 bg-purple-400 hover:bg-purple-500 text-white rounded-lg transition-colors"
                          title="添加预约"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {slotBookings.length > 0 ? (
                    <div className="p-3 space-y-2">
                      {slotBookings.map((booking) => {
                        const serviceInfo = SERVICE_DATA[booking.serviceType];
                        const isPremium = serviceInfo.tier === "premium";
                        const canCheckIn =
                          bookingDay === "today" &&
                          slot.id <= currentTimeSlot &&
                          queue.length < maxQueueSize;

                        return (
                          <div
                            key={booking.id}
                            className={`flex items-center gap-3 p-2 rounded-lg border ${
                              isPremium
                                ? "bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-300"
                                : "bg-gray-50 border-gray-200"
                            }`}
                          >
                            <div className="text-2xl">{booking.pet.emoji}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-800 text-sm">
                                  {booking.pet.name}
                                </span>
                                {isPremium && (
                                  <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-gradient-to-r from-amber-400 to-yellow-400 text-white text-xs rounded-full font-bold">
                                    <Crown className="w-3 h-3" />
                                    VIP
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1 text-xs text-gray-500">
                                <span>{serviceInfo.emoji}</span>
                                <span>{serviceInfo.name}</span>
                                <span>·</span>
                                <span>{serviceInfo.price}💰</span>
                              </div>
                            </div>
                            {canCheckIn && (
                              <button
                                onClick={() => checkInBooking(booking.id)}
                                className="px-2 py-1 bg-emerald-400 hover:bg-emerald-500 text-white text-xs rounded-lg font-bold transition-colors"
                              >
                                签到
                              </button>
                            )}
                            <button
                              onClick={() => removeBooking(booking.id)}
                              className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="取消预约"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="px-4 py-3 text-center text-gray-400 text-sm">
                      {isPast
                        ? "无预约记录"
                        : available
                          ? "空时段 · 可预约"
                          : "已满"}
                    </div>
                  )}

                  {selectedSlot === slot.id && available && !isPast && (
                    <div className="p-3 bg-purple-50 border-t border-purple-200">
                      <div className="text-xs text-purple-600 font-medium mb-2">
                        添加预约到此时段
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            const newBooking = generateRandomBooking(
                              bookingDay,
                              slot.id,
                            );
                            addBooking(newBooking);
                            setSelectedSlot(null);
                          }}
                          className="flex-1 py-2 bg-purple-400 hover:bg-purple-500 text-white rounded-lg text-sm font-bold transition-colors"
                        >
                          🎲 随机宠物 · 固定 {slot.label}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-purple-200">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Crown className="w-4 h-4 text-amber-500" />
              <span>赛级造型</span>
            </div>
            <div className="flex items-center gap-1">
              <Pill className="w-4 h-4 text-emerald-500" />
              <span>药浴护理</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                startNewDay();
              }}
              className="flex items-center gap-1 px-4 py-2 bg-gradient-to-r from-orange-400 to-amber-400 hover:from-orange-500 hover:to-amber-500 text-white rounded-lg font-bold transition-all hover:scale-105 shadow-sm"
            >
              <Sun className="w-4 h-4" />
              开始新一天
            </button>
            <button
              onClick={() => generateRandomBookings(bookingDay, 3)}
              className="px-4 py-2 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg font-bold transition-all hover:scale-105 shadow-sm"
            >
              ✨ 批量生成预约
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
