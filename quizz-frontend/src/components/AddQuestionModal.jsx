import { useState } from 'react';
import { FilePlus2, Loader2 } from 'lucide-react';
import Modal from './Modal';
import { useToast } from './Toast';
import { addQuestion } from '../api';

const field =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:ring-2 focus:ring-indigo-500 outline-none';
const label = 'block text-xs font-bold uppercase text-slate-500 mb-1';

export default function AddQuestionModal({ categories, onClose, onSaved }) {
  const toast = useToast();
  const [category, setCategory] = useState(categories[0] ?? '');
  const [title, setTitle] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correct, setCorrect] = useState(0);
  const [saving, setSaving] = useState(false);

  const setOption = (i, value) => setOptions((o) => o.map((x, idx) => (idx === i ? value : x)));

  async function submit(e) {
    e.preventDefault();
    const cat = category.trim();
    const t = title.trim();
    const opts = options.map((o) => o.trim());

    if (!cat || !t || opts.some((o) => !o)) {
      toast('Please fill out the category, the question and all 4 options.', 'error');
      return;
    }
    if (new Set(opts.map((o) => o.toLowerCase())).size !== 4) {
      toast('Each option must be different.', 'error');
      return;
    }

    setSaving(true);
    try {
      await addQuestion({
        title: t,
        option1: opts[0],
        option2: opts[1],
        option3: opts[2],
        option4: opts[3],
        category: cat,
        rightAnswer: opts[correct],
      });
      toast(`Added question to "${cat}"!`, 'success');
      await onSaved();
      onClose();
    } catch (err) {
      toast(err.message, 'error');
      setSaving(false);
    }
  }

  return (
    <Modal title="Add Custom Question" icon={FilePlus2} onClose={onClose}>
      <form onSubmit={submit} className="p-6 space-y-4 overflow-y-auto">
        <div>
          <label className={label} htmlFor="q-category">Category *</label>
          <input
            id="q-category"
            list="q-categories"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Pick an existing category or type a new one"
            className={field}
          />
          <datalist id="q-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div>
          <label className={label} htmlFor="q-title">Question Prompt *</label>
          <textarea
            id="q-title"
            rows={2}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Which HTTP status code indicates 'Teapot'?"
            className={field}
          />
        </div>

        <div className="space-y-2.5">
          <label className={label}>Options (select the radio button for the correct answer) *</label>
          {options.map((value, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="radio"
                name="correct-opt"
                aria-label={`Option ${i + 1} is correct`}
                checked={correct === i}
                onChange={() => setCorrect(i)}
                className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
              />
              <input
                type="text"
                value={value}
                onChange={(e) => setOption(i, e.target.value)}
                placeholder={`Option ${'ABCD'[i]}`}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70 text-white font-bold text-sm shadow-md inline-flex items-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Question
          </button>
        </div>
      </form>
    </Modal>
  );
}
