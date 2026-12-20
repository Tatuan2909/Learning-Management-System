import React from 'react';
import {
  KeyRound,
  AlertCircle
} from 'lucide-react';
import { PostLessonQuiz } from '../PostLessonQuiz';
import { CurriculumItem } from './types';
import { getQuizAccessKey } from './helpers';

interface QuizActivityViewProps {
  selectedActivity: CurriculumItem;
  setSelectedActivity: React.Dispatch<React.SetStateAction<CurriculumItem | null>>;
  unlockedQuizKeys: Record<string, boolean>;
  unlockedQuizPasswords: Record<string, string>;
  quizPasswordInput: string;
  setQuizPasswordInput: React.Dispatch<React.SetStateAction<string>>;
  quizPasswordError: string;
  setQuizPasswordError: React.Dispatch<React.SetStateAction<string>>;
  handleUnlockQuiz: (event: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  handleQuizPassed: () => void;
}

/* 1. QUIZ DEDICATED PAGE */
export const QuizActivityView: React.FC<QuizActivityViewProps> = ({
  selectedActivity,
  setSelectedActivity,
  unlockedQuizKeys,
  unlockedQuizPasswords,
  quizPasswordInput,
  setQuizPasswordInput,
  quizPasswordError,
  setQuizPasswordError,
  handleUnlockQuiz,
  handleQuizPassed
}) => (
  <div className="w-full space-y-6">
    {!(selectedActivity.hasPassword || !!selectedActivity.password?.trim()) || unlockedQuizKeys[getQuizAccessKey(selectedActivity)] ? (
      <PostLessonQuiz
        quizId={selectedActivity.quizId}
        quizPassword={unlockedQuizPasswords[getQuizAccessKey(selectedActivity)]}
        onBack={() => setSelectedActivity(null)}
        onNextLesson={handleQuizPassed}
      />
    ) : (
      <form
        onSubmit={handleUnlockQuiz}
        className="mx-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-700">
            <KeyRound className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-indigo-700">
              Bảo vệ bài trắc nghiệm
            </span>
            <h3 className="mt-1 text-xl sm:text-2xl font-semibold leading-tight text-slate-900">
              Nhập mật khẩu để bắt đầu làm bài
            </h3>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-500">
              Bài kiểm tra này chỉ mở sau khi bạn xác nhận đúng mật khẩu được cấp riêng cho bài trắc nghiệm.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="quiz-access-password" className="text-xs font-medium text-slate-700">
            Mật khẩu bài trắc nghiệm
          </label>
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="quiz-access-password"
              type="password"
              value={quizPasswordInput}
              onChange={(event) => {
                setQuizPasswordInput(event.target.value);
                setQuizPasswordError('');
              }}
              autoFocus
              placeholder="Nhập mật khẩu bài trắc nghiệm"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm font-semibold text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          {quizPasswordError && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{quizPasswordError}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setSelectedActivity(null)}
            className="rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200"
          >
            Quay lại đề cương
          </button>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Bắt đầu làm bài</span>
          </button>
        </div>
      </form>
    )}
  </div>
);
