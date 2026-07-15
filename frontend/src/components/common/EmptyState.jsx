import { Inbox } from 'lucide-react';

export default function EmptyState({ message = 'डेटा उपलब्ध नाही', icon: Icon = Inbox }) {
  return (
    <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-2xl bg-dark-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-dark-600" />
      </div>
      <p className="text-dark-400 text-sm">{message}</p>
    </div>
  );
}