import Link from "next/link";

export function AbodlyLogo({
  variant = "light",
  className = "h-8 w-auto",
  href,
}: {
  variant?: "light" | "dark";
  className?: string;
  href?: string;
}) {
  const src =
    variant === "dark"
      ? "/brand/abodly-logo-dark.svg"
      : "/brand/abodly-logo-light.svg";

  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Abodly" className={className} />
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
        {img}
      </Link>
    );
  }
  return img;
}

export function AbodlyLogoAdaptive({
  className = "h-8 w-auto",
  href,
}: {
  className?: string;
  href?: string;
}) {
  const content = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/abodly-logo-light.svg"
        alt="Abodly"
        className={`${className} dark:hidden`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/abodly-logo-dark.svg"
        alt="Abodly"
        className={`${className} hidden dark:block`}
      />
    </>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm">
        {content}
      </Link>
    );
  }
  return content;
}
