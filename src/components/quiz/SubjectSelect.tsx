import { Grade } from "@/data/categories";
import { ArrowLeft, BookOpen, Gamepad2 } from "lucide-react";
import { Link } from "react-router-dom";

interface SubjectSelectProps {
  grade: Grade;
  onBack: () => void;
}

const SubjectSelect = ({ grade, onBack }: SubjectSelectProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
      <div className="w-full max-w-lg flex flex-col h-full">
        <div className="text-center mb-10 opacity-0 animate-fade-up">
          <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2 font-display">
            {grade.label}
          </h1>
          <p className="text-lg text-muted-foreground font-subtitle font-semibold">Избери предмет</p>
        </div>

        <div className="flex flex-col gap-3 flex-1">
          {grade.subjects.map((subject, i) => {
            const Icon = subject.icon;
            const hasCategories = subject.categories.length > 0;
            return (
              <Link
                key={subject.id}
                to={`/grade/${encodeURIComponent(grade.id)}/subject/${encodeURIComponent(subject.id)}/`}
                aria-disabled={!hasCategories || undefined}
                tabIndex={!hasCategories ? -1 : undefined}
                onClick={(event) => { if (!hasCategories) event.preventDefault(); }}
                className="group flex items-center gap-4 w-full rounded-xl border-2 border-border bg-card p-5 text-left transition-all duration-200 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-0.5 active:scale-[0.98] aria-disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:hover:border-border aria-disabled:hover:shadow-none aria-disabled:hover:translate-y-0 opacity-0 animate-fade-up"
                style={{ animationDelay: `${100 + i * 80}ms` }}
              >
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                  style={{ backgroundColor: `hsl(${subject.color} / 0.12)` }}
                >
                  <Icon className="h-6 w-6" style={{ color: `hsl(${subject.color})` }} />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground text-base">{subject.label}</p>
                  <p className="text-sm text-muted-foreground">
                    {hasCategories
                      ? `${subject.categories.length} ${subject.categories.length === 1 ? "категорија" : "категории"}`
                      : "Наскоро"}
                  </p>
                </div>
              </Link>
            );
          })}

          {/* Textbooks Section */}
          {grade.id === "grade1" && <Link to="/games/?grade=1" className="flex min-h-20 items-center gap-4 rounded-xl border-2 border-amber-300 bg-amber-50 p-5 text-foreground hover:bg-amber-100">
            <Gamepad2 className="h-10 w-10 shrink-0 text-amber-700" aria-hidden="true" />
            <span><span className="block font-semibold">Ајде да играме!</span><span className="text-sm text-muted-foreground">Воз, театарче, играчки и весел дом</span></span>
          </Link>}
          <Link
            to={`/grade/${encodeURIComponent(grade.id)}/textbooks/`}
            className="group flex items-center gap-4 w-full rounded-xl border-2 border-border bg-gradient-to-br from-purple-500/10 to-pink-500/10 p-5 text-left transition-all duration-200 hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-0.5 active:scale-[0.98] opacity-0 animate-fade-up mt-2"
            style={{ animationDelay: `${100 + grade.subjects.length * 80}ms` }}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 bg-gradient-to-br from-purple-500 to-pink-500">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-foreground text-base">Учебници</p>
              <p className="text-sm text-muted-foreground">Образовни материјали</p>
            </div>
          </Link>
        </div>

        {/* Back Button */}
        <button
          onClick={onBack}
          className="mt-8 inline-flex items-center justify-center gap-2 w-full rounded-lg bg-orange-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-orange-500/20 transition-all duration-200 hover:bg-orange-600 hover:shadow-xl hover:shadow-orange-500/30 hover:-translate-y-0.5 active:scale-[0.97] opacity-0 animate-fade-up"
          style={{ animationDelay: `${100 + (grade.subjects.length + 1) * 80}ms` }}
        >
          <ArrowLeft className="h-4 w-4" />
          Назад
        </button>
      </div>
    </div>
  );
};

export default SubjectSelect;
