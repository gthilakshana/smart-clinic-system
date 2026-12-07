interface LoaderProps {
  label?: string;
}

export function Loader({ label = 'Loading clinic data...' }: LoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-[#475569]">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#E2E8F0] border-t-[#0F4C81]" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

