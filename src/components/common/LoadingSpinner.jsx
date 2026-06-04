export default function LoadingSpinner({ size = 'md', color = 'violet' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-3', xl: 'w-16 h-16 border-4' };
  return (
    <div className={`${sizes[size]} rounded-full border-transparent border-t-violet-500 border-r-violet-400/50 animate-spin`} />
  );
}
