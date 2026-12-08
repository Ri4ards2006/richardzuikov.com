import { useEffect, useRef, useState } from 'react';

export function useContactEmail() {
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  // Assembled at runtime so the address is not in the static markup.
  useEffect(() => {
    setEmail(`contact@${'richardzuikov.com'}`);
    return () => {
      clearTimeout(timerRef.current);
    };
  }, []);

  const copy = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return { email, copied, copy };
}
