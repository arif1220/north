import React, { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'product';
  schema?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  image = '/assets/images/hero_luna_sectional_1796358996933.jpg',
  type = 'website',
  schema
}) => {
  const schemaJson = schema ? JSON.stringify(schema) : '';

  useEffect(() => {
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const absoluteImage = image.startsWith('http')
      ? image
      : `${window.location.origin}${image.startsWith('/') ? image : `/${image}`}`;

    document.title = cleanTitle;
    upsertCanonical(canonicalUrl);
    upsertMeta('name', 'description', cleanDesc);

    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', cleanTitle);
    upsertMeta('property', 'og:description', cleanDesc);
    upsertMeta('property', 'og:image', absoluteImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', cleanTitle);
    upsertMeta('name', 'twitter:description', cleanDesc);
    upsertMeta('name', 'twitter:image', absoluteImage);

    const existingScript = document.getElementById('nh-route-jsonld');
    if (schemaJson) {
      const scriptEl =
        existingScript instanceof HTMLScriptElement
          ? existingScript
          : document.createElement('script');
      scriptEl.id = 'nh-route-jsonld';
      scriptEl.type = 'application/ld+json';
      scriptEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': Array.isArray(JSON.parse(schemaJson))
          ? JSON.parse(schemaJson)
          : [JSON.parse(schemaJson)]
      });
      if (!existingScript) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const routeScript = document.getElementById('nh-route-jsonld');
      if (routeScript) routeScript.remove();
    };
  }, [title, description, image, type, schemaJson]);

  return null;
};
