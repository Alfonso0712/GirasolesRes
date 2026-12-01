import React from 'react';

export interface SkipToContentLinkProps {
  targetId?: string;
}

export const SkipToContentLink: React.FC<SkipToContentLinkProps> = ({
  targetId = 'contenido-principal',
}) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(targetId);
    if (target) {
      e.preventDefault();
      target.focus();
    }
  };

  return (
    <a
      href={`#${targetId}`}
      onClick={handleClick}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:min-h-[44px] focus:inline-flex focus:items-center focus:rounded-xl focus:bg-primary focus:text-white focus:text-sm focus:font-bold focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-amber-300"
    >
      Saltar al contenido principal
    </a>
  );
};

export default SkipToContentLink;
