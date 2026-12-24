import { PixelWeather, type PixelWeatherHour } from "@/components/ui/chatcn/pixel-weather"

// A day at the lake (the example data from the chatcn docs): mist at sunrise, a clear noon,
// a storm in the afternoon, a red evening.
const day: PixelWeatherHour[] = [
  { temp: 7 },
  { temp: 6.7 },
  { temp: 6.3 },
  { temp: 6 },
  { temp: 5.6, condition: "fog", intensity: 0.5 },
  { temp: 5.1, condition: "fog", intensity: 0.75 },
  { temp: 5.5, condition: "fog" },
  { temp: 7, condition: "fog", intensity: 0.62 },
  { temp: 9 },
  { temp: 11 },
  { temp: 12.6 },
  { temp: 15.4 },
  { temp: 17 },
  { temp: 18.4, condition: "partly-cloudy", label: "Clouding over" },
  { temp: 18.2, condition: "cloudy", label: "Clouding over" },
  { temp: 14.2, condition: "storm", label: "Heavy rain" },
  { temp: 12, condition: "storm", intensity: 0.9, label: "Heavy rain" },
  { temp: 11.3, condition: "cloudy", intensity: 0.6, label: "Bright spells" },
  { temp: 12 },
  { temp: 11 },
  { temp: 10 },
  { temp: 9 },
  { temp: 8 },
  { temp: 7.5 },
  { temp: 7 },
]

export default function App() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#ece7df] p-4 sm:p-8 dark:bg-[#0f0f0f]">
      <div className="flex w-full max-w-[600px] flex-col items-center gap-5">
        <div className="w-full overflow-hidden rounded-[28px] shadow-[0_28px_70px_-30px_rgba(0,0,0,0.5)]">
          <PixelWeather
            location="Glen Orrin"
            hourly={day}
            sunrise="6:00"
            sunset="20:02"
            className="py-10 sm:py-16"
          />
        </div>
        <p className="text-center text-sm text-neutral-500 dark:text-neutral-400">
          拖动下方的小时条切换时间，也可以聚焦后用 ← → 键
        </p>
      </div>
    </main>
  )
}
