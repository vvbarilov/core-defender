import { memo, useState, type FormEvent } from 'react';

interface CommandFormProps {
  disabled: boolean;
  onSubmitWord: (word: string) => void;
}

export const CommandForm = memo(function CommandForm({
  disabled,
  onSubmitWord,
}: CommandFormProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!value.trim() || disabled) return;
    onSubmitWord(value);
    setValue('');
  };

  return (
    <form className="controls" autoComplete="off" onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        disabled={disabled}
        placeholder="Введите падающее слово и нажмите Enter..."
        autoFocus
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="submit" disabled={disabled}>
        Огонь
      </button>
    </form>
  );
});
