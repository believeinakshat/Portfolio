/** A project's logo, as a button that opens the project. */
export function LogoLink({ src, href, label }: { src: string; href: string; label: string }) {
  const outside = href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' };
  return (
    <a className="logo-button" href={href} aria-label={label} title={label} {...outside}>
      <img src={src} alt="" width="52" height="52" />
    </a>
  );
}
