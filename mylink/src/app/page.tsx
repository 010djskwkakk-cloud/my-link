import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "김유림 | 프로필",
  description: "김유림의 프로필 페이지",
};

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        {/* 아바타 / 이니셜 원형 아이콘 */}
        <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 text-3xl font-semibold text-white shadow-md">
          김
        </div>

        {/* 이름 */}
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          김유림
        </h1>

        {/* 역할 태그 */}
        <p className="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400">
          Frontend & Vibe Developer
        </p>

        {/* 소개글 */}
        <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          안녕하세요! AI와 최신 웹 기술을 활용해 아이디어를 빠르게 실현하는 개발자 김유림입니다. 
          더 나은 사용자 경험(UX)과 깔끔한 코드를 위해 지속적으로 성장하고 있습니다.
        </p>

        {/* 태그 / 뱃지 */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            💻 웹 개발자
          </span>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            🚀 AI & 바이브 코딩
          </span>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            ✨ 문제 해결사
          </span>
        </div>
      </div>
    </main>
  );
}
