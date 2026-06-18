import { Tooltip } from "@/components/ui/Tooltip";
import { cx } from "@/lib/classnames";

export type AppSection = "generate" | "assets" | "history" | "settings" | "api";

interface AppSidebarProps {
  activeSection: AppSection;
  onSectionChange: (section: AppSection) => void;
}

const NAV_ITEMS: Array<{
  value: AppSection;
  label: string;
  icon: "spark" | "assets" | "history" | "settings" | "api";
}> = [
  { value: "generate", label: "Generar", icon: "spark" },
  { value: "assets", label: "Recursos", icon: "assets" },
  { value: "history", label: "Historial", icon: "history" },
  { value: "settings", label: "Ajustes", icon: "settings" },
  { value: "api", label: "API status", icon: "api" },
];

function NavIcon({ icon }: { icon: (typeof NAV_ITEMS)[number]["icon"] }) {
  if (icon === "assets") {
    return (
      <path
        d="M5 8.5A3.5 3.5 0 0 1 8.5 5h7A3.5 3.5 0 0 1 19 8.5v7a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 5 15.5v-7Zm4 7 2.4-2.4a1 1 0 0 1 1.4 0l.6.6 1-1a1 1 0 0 1 1.4 0L19 16"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    );
  }

  if (icon === "history") {
    return (
      <path
        d="M12 7v5l3 2M5.3 9A7 7 0 1 1 5 15m0 0H2.5M5 15v-2.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    );
  }

  if (icon === "settings") {
    return (
      <path
        d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm7.2 2.2-.9-.5.1-1a2 2 0 0 0-2.6-2.1l-.9.4-.8-.6a2 2 0 0 0-2.4 0l-.8.6-.9-.4a2 2 0 0 0-2.6 2.1l.1 1-.9.5a2 2 0 0 0 0 3.5l.9.5-.1 1a2 2 0 0 0 2.6 2.1l.9-.4.8.6a2 2 0 0 0 2.4 0l.8-.6.9.4a2 2 0 0 0 2.6-2.1l-.1-1 .9-.5a2 2 0 0 0 0-3.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    );
  }

  if (icon === "api") {
    return (
      <path
        d="M7 8h10M7 12h10M7 16h6M5.5 4.5h13A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6a1.5 1.5 0 0 1 1.5-1.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    );
  }

  return (
    <path
      d="m12 3 1.4 4.7L18 9l-4.6 1.3L12 15l-1.4-4.7L6 9l4.6-1.3L12 3Zm5 11 .7 2.3L20 17l-2.3.7L17 20l-.7-2.3L14 17l2.3-.7L17 14Z"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
    />
  );
}

export function AppSidebar({
  activeSection,
  onSectionChange,
}: AppSidebarProps) {
  return (
    <nav className="hidden h-full w-[72px] shrink-0 flex-col items-center border-r border-white/10 bg-neutral-950 px-3 py-4 md:flex">
      <button
        aria-label="ESW Video Generator"
        className="motion-pressable grid h-11 w-11 place-items-center rounded-xl bg-lime-300 text-sm font-black tracking-tight text-neutral-950"
        type="button"
        onClick={() => onSectionChange("generate")}
      >
        ES
      </button>

      <div className="mt-8 grid gap-2">
        {NAV_ITEMS.map((item) => {
          const active = item.value === activeSection;

          return (
            <Tooltip key={item.value} label={item.label}>
              <button
                aria-label={item.label}
                className={cx(
                  "motion-pressable grid h-11 w-11 place-items-center rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300",
                  active
                    ? "bg-white text-neutral-950"
                    : "text-neutral-500 hover:bg-white/[0.07] hover:text-white",
                )}
                type="button"
                onClick={() => onSectionChange(item.value)}
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <NavIcon icon={item.icon} />
                </svg>
              </button>
            </Tooltip>
          );
        })}
      </div>

      <div className="mt-auto grid gap-3">
        <Tooltip label="Perfil">
          <button
            aria-label="Perfil"
            className="motion-pressable grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-sm font-semibold text-neutral-300"
            type="button"
          >
            A
          </button>
        </Tooltip>
      </div>
    </nav>
  );
}
