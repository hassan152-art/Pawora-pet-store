import { useState } from 'react';
import { ImageUp } from 'lucide-react';
import { compressImage } from '../utils/receipt';

export function ReceiptPicker({ value, onChange }: { value: string; onChange: (dataUrl: string) => void }) {
  const [error, setError] = useState('');
  return (
    <div>
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-[#CBBCD7] bg-white p-4 text-center text-xs font-semibold text-[#5E3E8C] hover:border-[#7856A6]">
        {value ? (
          <img src={value} alt="Your payment slip" className="max-h-44 rounded-xl object-contain" />
        ) : (
          <ImageUp className="h-7 w-7" />
        )}
        <span>{value ? 'Change picture' : 'Upload payment slip picture'}</span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setError('');
            try {
              onChange(await compressImage(file));
            } catch (err) {
              onChange('');
              setError(err instanceof Error ? err.message : 'Could not read the picture.');
            }
          }}
        />
      </label>
      {error && <p className="mt-1.5 text-xs font-semibold text-[#9E2A47]">{error}</p>}
    </div>
  );
}
