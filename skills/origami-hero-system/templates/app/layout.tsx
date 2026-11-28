import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nirvana.computer"),
  title: "Nirvana Computers | Personal computing, on your terms.",
  description:
    "Nirvana Computers is building a personal daily driver with useful automation, software you can customize, and control over the code you run.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Nirvana Computers",
    description: "Nirvana Computers is building a personal daily driver with useful automation, software you can customize, and control over the code you run.",
    url: "https://nirvana.computer",
    siteName: "Nirvana Computers",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

/**
 * Browser extensions ( Grammarly, ad blockers, shortcut helpers ) mutate the
 * server HTML before React hydrates, adding attributes React then reports as
 * hydration mismatches. Strip only those known injected attributes while the
 * document is parsing, and stop watching shortly after hydration so this has
 * no ongoing cost. Nothing else in the DOM is touched.
 */
const stripInjectedAttributes = `(function () {
  var fixed = ['bis_skin_checked', 'bis_register', 'cz-shortcut-listen'];
  function injected(name) {
    if (fixed.indexOf(name) !== -1) return true;
    return name.indexOf('__processed_') === 0 && name.slice(-2) === '__';
  }
  function clean(el) {
    var attrs = el.attributes;
    for (var i = attrs.length - 1; i >= 0; i--) {
      if (injected(attrs[i].name)) el.removeAttribute(attrs[i].name);
    }
  }
  function cleanTree(root) {
    if (root.nodeType !== 1) return;
    clean(root);
    var nodes = root.querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) clean(nodes[i]);
  }
  var observer = new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i++) {
      var record = records[i];
      if (record.type === 'attributes') clean(record.target);
      else {
        for (var j = 0; j < record.addedNodes.length; j++) cleanTree(record.addedNodes[j]);
      }
    }
  });
  observer.observe(document.documentElement, {
    subtree: true, childList: true, attributes: true, attributeFilter: fixed
  });
  document.addEventListener('DOMContentLoaded', function () {
    cleanTree(document.documentElement);
  }, { once: true });
  window.setTimeout(function () { observer.disconnect(); }, 5000);
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <head>
        <Script
          id="strip-injected-attributes"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: stripInjectedAttributes }}
        />
        <noscript>
          <style>{`.hero-reveal-item,.nav-reveal-item{opacity:1!important;transform:none!important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col">
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
