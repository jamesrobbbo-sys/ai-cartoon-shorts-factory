export function VideoPreview({ src }: { src?: string }) {
  return (
    <div className="grid aspect-[9/16] place-items-center overflow-hidden rounded-panel border border-slate-200 bg-slate-900 text-center text-white shadow-soft">
      {src ? (
        <video className="h-full w-full object-cover" src={src} controls />
      ) : (
        <div className="px-5">
          <p className="text-lg font-black">Manual final video upload</p>
          <p className="mt-2 text-sm text-slate-300">Add a final video file path in Phase 1, or connect uploads in Phase 2.</p>
        </div>
      )}
    </div>
  );
}
