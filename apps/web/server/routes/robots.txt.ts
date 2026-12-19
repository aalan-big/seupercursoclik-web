// /robots.txt — o Sitemap exige endereço completo, então sai do domínio em que o site foi aberto.
export default defineEventHandler((event) => {
  const { origin } = getRequestURL(event);
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  return `User-Agent: *\nDisallow: /checkout\nDisallow: /pedido/\nDisallow: /minhas-fotos\n\nSitemap: ${origin}/sitemap.xml\n`;
});
