export default function BrandStrip() {
  const logos = [
    {
      alt: "LuxCorp",
      src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=200&auto=format&q=60",
    },
    {
      alt: "NovaBank",
      src: "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?w=200&auto=format&q=60",
    },
    {
      alt: "AeroTech",
      src: "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=200&auto=format&q=60",
    },
    {
      alt: "Health+",
      src: "https://images.unsplash.com/photo-1516549655169-df83a077451f?w=200&auto=format&q=60",
    },
    {
      alt: "EduX",
      src: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=200&auto=format&q=60",
    },
  ];
  return (
    <div className="mt-10 overflow-hidden">
      <div className="flex items-center gap-10 opacity-70 grayscale hover:grayscale-0 transition">
        {logos.map((l) => (
          <img key={l.alt} src={l.src} alt={l.alt} className="h-8 w-auto" />
        ))}
      </div>
    </div>
  );
}
