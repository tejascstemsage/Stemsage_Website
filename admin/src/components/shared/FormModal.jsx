import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Loader2 } from 'lucide-react';
import ImageUploader from './ImageUploader';

const box = (error) => `w-full px-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent ${error ? 'border-red-300 bg-red-50' : 'border-slate-300 hover:border-slate-400'}`;

export default function FormModal({ isOpen, onClose, onSubmit, title, note, schema, defaultValues = {}, fields = [], isSubmitting = false, submitLabel = 'Save' }) {
  const { register, handleSubmit, control, setValue, formState: { errors } } = useForm({ resolver: zodResolver(schema), defaultValues });
  const values = useWatch({ control });
  const [uploads, setUploads] = useState(0);
  if (!isOpen) return null;

  const onBusy = (on) => setUploads((n) => n + (on ? 1 : -1));
  const input = ({ name, type = 'text', placeholder, options }, error) => {
    if (type === 'textarea') return <textarea id={name} {...register(name)} placeholder={placeholder} rows={4} className={box(error)} />;
    if (type === 'number') return <input id={name} type="number" min="0" step="any" {...register(name, { valueAsNumber: true })} placeholder={placeholder} className={box(error)} />;
    if (type === 'select') return <select id={name} {...register(name)} className={box(error)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
    if (type === 'image' || type === 'images') return <ImageUploader name={name} control={control} error={error} multiple={type === 'images'} onBusy={onBusy} />;
    if (type === 'video') return <ImageUploader name={name} control={control} error={error} kind="video" onBusy={onBusy} onPoster={(url) => setValue('avatar', { url })} />;
    return <input id={name} type={type} {...register(name)} placeholder={placeholder} className={box(error)} />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl border border-slate-100">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10 rounded-t-2xl">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {note && <p className="text-sm text-slate-600">{note}</p>}
          {fields.filter((f) => !f.when || f.when(values)).map((f) => {
            const error = errors[f.name];
            if (f.type === 'checkbox') {
              return (
                <label key={f.name} className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
                  <input type="checkbox" {...register(f.name)} className="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500" />
                  {f.label}
                </label>
              );
            }
            const isFile = ['image', 'images', 'video'].includes(f.type);
            const Label = isFile ? 'p' : 'label';
            return (
              <div key={f.name} className="space-y-1.5">
                <Label {...(!isFile && { htmlFor: f.name })} className="block text-sm font-medium text-slate-700">
                  {f.label}{f.required && <span className="text-red-500"> *</span>}
                </Label>
                {input(f, error)}
                {error && !isFile && <p className="text-sm text-red-500">{error.message}</p>}
                {f.description && !error && <p className="text-sm text-slate-500">{f.description}</p>}
              </div>
            );
          })}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting || uploads > 0} className="px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {uploads > 0 ? 'Uploading…' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
