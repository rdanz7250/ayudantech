export default function DashboardPreview() {
    return (
      <div className="bg-white border border-violet-200 p-8 rounded-none relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Reputación SBT</p>
            <p className="text-3xl font-mono text-violet-600">100% EFECTIVIDAD</p>
          </div>
          <div className="space-y-2 border-x border-violet-200 px-8">
            <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Yield Acumulado</p>
            <p className="text-3xl font-mono text-emerald-600">$0.00 USD</p>
          </div>
          <div className="space-y-2">
            <p className="text-slate-500 text-sm uppercase tracking-widest font-bold">Fondo de Previsión</p>
            <p className="text-3xl font-mono text-slate-900">60/40 ACTIVO</p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 h-[2px] bg-violet-500 w-full shadow-[0_0_10px_rgba(124,58,237,0.5)]" />
      </div>
    );
  }