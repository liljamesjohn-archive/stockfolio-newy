export function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 200 174"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Symmetrical V-Triangle Logo</title>
      <defs>
        <mask id="v-cutout">
          <rect fill="white" height="100%" width="100%" />
          <path
            d="M0 10 L94 180 L106 180 L200 10 L170 20 L100 150 L30 20 Z"
            fill="black"
          />
        </mask>
      </defs>

      <polygon
        fill="currentColor"
        mask="url(#v-cutout)"
        points="100,0 200,173.2 0,173.2"
      />
    </svg>
  );
}
