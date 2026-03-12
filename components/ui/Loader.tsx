export function Loader({ text }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <div className="w-8 h-8 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin" />
      {text && (
        <p className="text-[13px] font-bold text-[#8E8E93] animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}
