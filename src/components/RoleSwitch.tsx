import { GraduationCap, UserRound } from "lucide-react";

import type { UserRole } from "@/types/chat";

interface RoleSwitchProps {
  role: UserRole;
  onChange: (role: UserRole) => void;
}

export function RoleSwitch({ role, onChange }: RoleSwitchProps) {
  let studentButtonClass =
    "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold";
  let teacherButtonClass = studentButtonClass;

  if (role === "student") {
    studentButtonClass += " bg-white text-indigo-700 shadow-sm";
    teacherButtonClass += " text-slate-500";
  } else {
    teacherButtonClass += " bg-white text-indigo-700 shadow-sm";
    studentButtonClass += " text-slate-500";
  }

  return (
    <div>
      <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">
        Preview as
      </p>
      <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
        <button
          className={studentButtonClass}
          onClick={() => onChange("student")}
          type="button"
        >
          <UserRound className="size-4" />
          Student
        </button>
        <button
          className={teacherButtonClass}
          onClick={() => onChange("teacher")}
          type="button"
        >
          <GraduationCap className="size-4" />
          Teacher
        </button>
      </div>
    </div>
  );
}
