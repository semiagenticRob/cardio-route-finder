import { useState } from 'react';
import { useShareLink } from '../../hooks/useShareLink.js';

export function ShareLink() {
  const { copyShareLink } = useShareLink();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await copyShareLink();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button className="share-btn" onClick={handleCopy}>
      {copied ? '✓ Copied!' : 'Copy share link'}
    </button>
  );
}
