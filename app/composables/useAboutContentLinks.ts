/** Localize service links authored in About CMS HTML and route normal clicks in-app. */
export function useAboutContentLinks() {
  const router = useRouter();
  const { localizedPath } = useLocale();
  const servicePath = /^\/services\/(?:web-dev|telegram-bots|api-services-crm|ai-integrations|ux-ui|refactoring-migrations)$/;

  function localizeAboutLinks(html: string | null): string | null {
    if (!html) return html;
    return html.replace(/href=(["'])(\/services\/[a-z0-9-]+)\1/g, (match, quote, path: string) => {
      if (!servicePath.test(path)) return match;
      const href = router.resolve(localizedPath(path)).href;
      return `href=${quote}${href}${quote} data-about-route=${quote}${path}${quote}`;
    });
  }

  function onAboutLinkClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element) || !(event.currentTarget instanceof Element)) return;
    const anchor = event.target.closest('a[data-about-route]');
    if (!(anchor instanceof HTMLAnchorElement) || !event.currentTarget.contains(anchor)) return;
    if ((anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) return;
    const path = anchor.dataset.aboutRoute;
    if (!path || !servicePath.test(path)) return;
    event.preventDefault();
    void router.push(localizedPath(path));
  }

  return { localizeAboutLinks, onAboutLinkClick };
}
