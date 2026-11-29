import { GROUP_NAME } from "@/lib/data";
import { withBase } from "@/lib/base-path";

export function ScoutLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "h-10 w-10",
    md: "h-16 w-16",
    lg: "h-24 w-24",
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={withBase("/logo.png")}
      alt="山風複式童軍團團徽"
      className={`${sizes[size]} shrink-0 rounded-full border border-scout-green/20 bg-scout-cream object-contain`}
    />
  );
}

export function GroupHeader({ showMotto = false }: { showMotto?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <ScoutLogo size="lg" />
      <h1 className="text-xl font-bold text-scout-green-dark">{GROUP_NAME}</h1>
      {showMotto && (
        <p className="text-sm text-gray-500">團訓：仁、義、禮、智、信</p>
      )}
    </div>
  );
}
