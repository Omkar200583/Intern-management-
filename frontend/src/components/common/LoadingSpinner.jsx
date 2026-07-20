<<<<<<< HEAD
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ size = 'md', text = 'लोड होत आहे...' }) {
  const sizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <Loader2 className={`${sizeMap[size]} text-accent animate-spin`} />
      {text && <p className="text-sm text-dark-400">{text}</p>}
    </div>
  );
=======
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ size = 'md', text = 'लोड होत आहे...' }) {
  const sizeMap = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <Loader2 className={`${sizeMap[size]} text-accent animate-spin`} />
      {text && <p className="text-sm text-dark-400">{text}</p>}
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}