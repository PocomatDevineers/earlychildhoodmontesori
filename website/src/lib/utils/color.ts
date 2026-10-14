const DATE_COLORS = [
  'bg-gradient-to-br from-[#ff7a9c] to-[#e0426c]',
  'bg-gradient-to-br from-[#5aa8ff] to-[#2467d1]',
  'bg-gradient-to-br from-[#4fd18b] to-[#11905a]',
  'bg-gradient-to-br from-[#f7b955] to-[#d48a1a]',
  'bg-gradient-to-br from-[#a880ff] to-[#6f3fd1]',
  'bg-gradient-to-br from-[#2f3e5e] to-[#1a2338]',
] as const;

export function colorFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return DATE_COLORS[hash % DATE_COLORS.length];
}