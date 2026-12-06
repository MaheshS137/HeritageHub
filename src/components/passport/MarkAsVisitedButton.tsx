import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Compass, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface MarkAsVisitedButtonProps {
  destinationKey: string;
  destinationType: 'monument' | 'district' | 'culture' | 'story';
  destinationName: string;
  districtId: string;
  districtName: string;
  categoryTag?: string;
  compact?: boolean;
  onStatusChange?: (visited: boolean) => void;
}

// Lightweight module cache so multiple buttons on the same page stay synced without hammering the server
let cachedKeysPromise: Promise<Set<string>> | null = null;
let cachedVisitIdByKey = new Map<string, string>();
let cachedUserId: string | null = null;

export function invalidateVisitedCache() {
  cachedKeysPromise = null;
  cachedVisitIdByKey = new Map<string, string>();
  cachedUserId = null;
}

async function fetchUserVisitedKeys(userId: string): Promise<Set<string>> {
  if (cachedUserId === userId && cachedKeysPromise) {
    return cachedKeysPromise;
  }
  cachedUserId = userId;
  cachedKeysPromise = fetch('/api/passport/me')
    .then(async (res) => {
      if (!res.ok) return new Set<string>();
      const data = await res.json();
      const map = new Map<string, string>();
      const keys = new Set<string>();
      for (const v of data.visits || []) {
        keys.add(v.destinationKey);
        map.set(v.destinationKey, v.id);
      }
      cachedVisitIdByKey = map;
      return keys;
    })
    .catch(() => new Set<string>());
  return cachedKeysPromise;
}

export function MarkAsVisitedButton({
  destinationKey,
  destinationType,
  destinationName,
  districtId,
  districtName,
  categoryTag = 'monument',
  compact = false,
  onStatusChange,
}: MarkAsVisitedButtonProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [visited, setVisited] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) {
      setVisited(false);
      return;
    }
    fetchUserVisitedKeys(user.id).then((keys) => {
      if (active) {
        setVisited(keys.has(destinationKey));
      }
    });
    return () => {
      active = false;
    };
  }, [user, destinationKey]);

  const handleToggle = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setBusy(true);
    try {
      if (visited) {
        const visitId = cachedVisitIdByKey.get(destinationKey);
        if (visitId) {
          const res = await fetch(`/api/passport/visits/${encodeURIComponent(visitId)}`, {
            method: 'DELETE',
          });
          if (res.ok) {
            invalidateVisitedCache();
            setVisited(false);
            onStatusChange?.(false);
          }
        }
      } else {
        const res = await fetch('/api/passport/visits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            destinationKey,
            destinationType,
            destinationName,
            districtId,
            districtName,
            categoryTag,
            visitedDate: new Date().toISOString().slice(0, 10),
          }),
        });
        if (res.ok) {
          invalidateVisitedCache();
          await fetchUserVisitedKeys(user.id);
          setVisited(true);
          onStatusChange?.(true);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      disabled={busy}
      onClick={handleToggle}
      title={
        visited
          ? 'Recorded in your Heritage Passport (click to remove)'
          : 'Explicitly record this destination as visited in your Heritage Passport'
      }
      className={`inline-flex items-center gap-1.5 font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
        compact ? 'px-3 py-1.5 text-xs min-h-[34px]' : 'px-3.5 py-2 text-xs min-h-[38px]'
      } ${
        visited
          ? 'bg-emerald-700 text-[#FFFFFF] border-emerald-700 hover:bg-emerald-800'
          : 'bg-[#FFFDF7] text-[#292522] border-[#EADEC8] hover:border-[#C92332] hover:text-[#941D2A]'
      }`}
    >
      {busy ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
      ) : visited ? (
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <Compass className="w-3.5 h-3.5 text-[#C92332]" aria-hidden="true" />
      )}
      <span>{visited ? 'Visited in Passport' : 'Mark as Visited'}</span>
    </button>
  );
}
