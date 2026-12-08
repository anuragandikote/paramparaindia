import Image from "next/image";

export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] w-full flex-col items-center justify-center bg-[#FAF7F2] px-4 py-16"
    >
      <div className="flex flex-col items-center">
        <div className="relative flex items-center justify-center rounded-2xl border border-stone-200/80 bg-white px-7 py-4 shadow-sm">
          <Image
            src="/images/logo.png"
            alt="Parampara India"
            width={132}
            height={60}
            priority
            className="h-auto w-auto object-cover"
          />
        </div>

        {/* Sleek indeterminate progress bar */}
        <div className="mt-6 h-[3px] w-44 overflow-hidden rounded-full bg-stone-200">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-orange-700 via-amber-500 to-orange-700 animate-[loader-slide_1.1s_ease-in-out_infinite]" />
        </div>

        <p className="mt-3 text-xs font-medium tracking-wide text-stone-500">
          {label}
        </p>
      </div>

      <style>{`
        @keyframes loader-slide {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(220%);
          }
        }
      `}</style>
    </div>
  );
}
