import type {
  LanguageCode,
  LanguageOption,
} from "@/types/chat";
interface LanguageSelectorProps {
  languages: LanguageOption[];
  selectedCode: LanguageCode;
  onChange: (code: LanguageCode) => void;
}

export function LanguageSelector({
  languages,
  selectedCode,
  onChange,
}: LanguageSelectorProps) {
  return (
    <div>
      <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
        Practice language
      </p>
      <div className="grid grid-cols-2 gap-2">
        {languages.map((language) => {
          const selected = language.code === selectedCode;
          let buttonClass =
            "rounded-2xl border px-3 py-2 text-left transition";
          let smallTextClass = "block text-xs text-slate-400";

          if (selected) {
            buttonClass +=
              " border-indigo-200 bg-indigo-600 text-white shadow-md";
            smallTextClass = "block text-xs text-indigo-100";
          } else {
            buttonClass +=
              " border-slate-200 bg-white text-slate-600 hover:bg-indigo-50";
          }

          return (
            <button
              className={buttonClass}
              key={language.code}
              onClick={() => onChange(language.code)}
              type="button"
            >
              <span className="flex items-center gap-2">
                <span className="text-lg">{language.flag}</span>
                <span>
                  <span className="block text-sm font-bold">
                    {language.nativeName}
                  </span>
                  <span className={smallTextClass}>{language.label}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
