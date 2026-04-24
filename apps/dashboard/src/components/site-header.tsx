import { Avatar, AvatarFallback } from "@repo/design-system/avatar";
import { Logo } from "@/components/logo";

const nav = [
  { label: "Home", href: "/" },
  { label: "Trades", href: "/trades" },
  { label: "Analysis", href: "/analysis" },
  { label: "Settings", href: "/settings" },
] as const;

const activeNav = "Home";
const portfolioName = "Main Portfolio";

export function SiteHeader() {
  return (
    <header className="bg-[#FAFAFB]">
      <div className="border-[#ECECEE] border-b">
        <div className="mx-auto flex h-14 w-full items-center gap-3 px-6">
          <a
            aria-label="Homepage"
            className="flex items-center gap-2.5"
            href="/"
          >
            <Logo className="size-5 text-foreground" />
            <span className="font-medium text-[#2B2B34] text-sm tracking-tight">
              Stockfolio
            </span>
          </a>
          <SlashSep />
          <button
            className="flex items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted"
            type="button"
          >
            <span className="font-medium text-[#2B2B34] text-sm tracking-tight">
              {portfolioName}
            </span>
            <ChevronsUpDownIcon />
          </button>
          <div className="ml-auto">
            <button
              aria-label="Account menu"
              className="flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
              type="button"
            >
              <Avatar className="size-7 bg-white">
                <AvatarFallback className="bg-white">M</AvatarFallback>
              </Avatar>
            </button>
          </div>
        </div>
      </div>

      <div className="border-[#ECECEE] border-b max-lg:hidden">
        <div className="mx-auto w-full px-6">
          <nav aria-label="Primary" className="-mb-px flex items-center gap-6">
            {nav.map((item) => {
              const active = item.label === activeNav;
              return (
                <a
                  aria-current={active ? "page" : undefined}
                  className={`border-b py-3 text-sm transition-colors ${
                    active
                      ? "border-foreground font-medium text-[#2B2B34]"
                      : "border-transparent text-[#5F5F6F] hover:text-[#2B2B34]"
                  }`}
                  href={item.href}
                  key={item.label}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}

function SlashSep() {
  return (
    <svg
      aria-hidden="true"
      className="text-muted-foreground/50"
      fill="none"
      height="20"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1"
      viewBox="0 0 24 24"
      width="20"
    >
      <path d="M16.88 3.549 7.12 20.451" />
    </svg>
  );
}

function ChevronsUpDownIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className="text-[#5F5F6F]"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
    </svg>
  );
}
