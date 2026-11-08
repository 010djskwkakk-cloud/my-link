import Link from "next/link";
import { UserX, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center font-sans p-4 relative overflow-hidden">
      <div className="absolute top-1/3 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-md w-full bg-slate-900/90 border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-rose-500/5">
          <UserX className="w-8 h-8" />
        </div>

        <div className="inline-block px-3 py-1 rounded-full bg-rose-950/60 border border-rose-800/60 text-rose-300 text-xs font-mono font-bold mb-3">
          404 NOT FOUND
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-white mb-2">
          페이지 또는 사용자를 찾을 수 없습니다
        </h1>

        <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
          요청하신 경로가 올바르지 않거나, 찾으시는 사용자의 링크 페이지가 존재하지 않습니다.
        </p>

        <div className="flex items-center justify-center">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition hover:scale-[1.02] active:scale-[0.98]"
          >
            <Home className="w-4 h-4" />
            <span>MyLink 홈으로 이동</span>
          </Link>
        </div>
      </div>

      <p className="mt-8 text-[11px] text-slate-600 font-mono">
        MyLink &middot; 404
      </p>
    </div>
  );
}
