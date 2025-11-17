"use client";

interface EmulatorControlsProps {
  onRun: () => void;
  onStop: () => void;
  onReset: () => void;
  onStep: () => void;
  isRunning: boolean;
}

export function EmulatorControls({
  onRun,
  onStop,
  onReset,
  onStep,
  isRunning,
}: EmulatorControlsProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onRun}
        disabled={isRunning}
        className={`px-4 py-2 rounded font-semibold transition-colors ${
          isRunning
            ? "bg-gray-600 text-gray-400 cursor-not-allowed"
            : "bg-green-600 hover:bg-green-700 text-white"
        }`}
      >
        ▶ Run
      </button>
      <button
        onClick={onStop}
        disabled={!isRunning}
        className={`px-4 py-2 rounded font-semibold transition-colors ${
          !isRunning
            ? "bg-gray-600 text-gray-400 cursor-not-allowed"
            : "bg-red-600 hover:bg-red-700 text-white"
        }`}
      >
        ⏹ Stop
      </button>
      <button
        onClick={onReset}
        className="px-4 py-2 rounded font-semibold bg-yellow-600 hover:bg-yellow-700 text-white transition-colors"
      >
        ↻ Reset
      </button>
      <button
        onClick={onStep}
        disabled={isRunning}
        className={`px-4 py-2 rounded font-semibold transition-colors ${
          isRunning
            ? "bg-gray-600 text-gray-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700 text-white"
        }`}
      >
        ⏯ Step
      </button>
      <div className="ml-auto flex items-center gap-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isRunning ? "bg-green-500 animate-pulse" : "bg-gray-500"
          }`}
        ></div>
        <span className="text-sm text-gray-400">
          {isRunning ? "Running" : "Stopped"}
        </span>
      </div>
    </div>
  );
}
