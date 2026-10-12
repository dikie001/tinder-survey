interface ProgressBarProps {
  progress: number;
}

export default function ProgressBar({ progress }: ProgressBarProps) {
  return (
    <div className="h-1 bg-slate-200">
      <div
        className="h-full bg-gradient-to-r from-red-500 to-red-600 transition-all duration-300"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
