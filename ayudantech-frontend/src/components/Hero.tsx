interface HeroProps {
    title: string;
    highlight: string;
    subtitle: string;
  }
  
  export default function Hero({ title, highlight, subtitle }: HeroProps) {
    return (
      <div className="text-center mt-12">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6">
          {title} <span className="text-[#00d1ff] text-neon">{highlight}</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          {subtitle}
        </p>
        <div className="flex gap-4 justify-center">
          <button className="bg-[#00d1ff]/10 text-[#00d1ff] border border-[#00d1ff] px-8 py-3 font-bold hover:bg-[#00d1ff] hover:text-black transition-all">
            BUSCAR TÉCNICO
          </button>
          <button className="bg-white text-black px-8 py-3 font-bold hover:bg-gray-200 transition-all">
            SOY TÉCNICO
          </button>
        </div>
      </div>
    );
  }