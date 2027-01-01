export function OxideMark({
  width = 18,
  height = 22,
  className,
}: {
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="176 150 160 212"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M179 187.5L212 154H298.5L303.2 158.7L275.3 196.2H235L222.2 209V220.6L179 195.8Z" />
      <path d="M312.5 168L332 187.5V306.5L288.8 281.5V209L283.2 203.2Z" />
      <path d="M332 317.8V325.5L299 359H215.2L243.5 316.2H276.4L288.8 303.8V293Z" />
      <path d="M179 207L222.2 231.8V304L233 314.8L204.2 350.5L179 325.3Z" />
    </svg>
  );
}
