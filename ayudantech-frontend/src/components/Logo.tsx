import Image from 'next/image';

export default function Logo() {
  return (
    <div className="flex items-center gap-3">
      {/* Asegúrate de que 'src' coincida exactamente 
        con el nombre del archivo que pusiste en /public
      */}
      <div className="relative w-12 h-12 overflow-hidden">
        <Image 
          src="/logo-ayudantech.jpg" 
          alt="Ayudantech Logo" 
          fill
          style={{ objectFit: 'contain' }}
          className="pixelated" 
        />
      </div>
      <span className="text-[#00d2ff] font-pixel text-lg tracking-wider uppercase text-neon hidden sm:block">
        Ayudantech
      </span>
    </div>
  );
}