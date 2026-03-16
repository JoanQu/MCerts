import { useState } from 'react';
import { useProgressStore } from '../../store/useProgressStore';
import questionsData from '../../data/md102/questions.json';
import type { Question } from '../../types';
import { Bookmark, BookmarkX, StickyNote, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

const allQuestions = questionsData as Question[];

export default function BookmarksPage() {
  const { getBookmarked, setStatus, setNote, progress } = useProgressStore();
  const bookmarked = getBookmarked();

  const bookmarkedQuestions = allQuestions.filter((q) =>
    bookmarked.some((b) => b.questionId === q.id)
  );

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Bookmarks</h1>
        <p className="text-slate-400 text-sm mt-0.5">
          {bookmarkedQuestions.length} question{bookmarkedQuestions.length !== 1 ? 's' : ''} saved for review
        </p>
      </div>

      {bookmarkedQuestions.length === 0 ? (
        <div className="text-center py-20 space-y-3">
          <Bookmark size={40} className="text-navy-600 mx-auto" />
          <p className="text-slate-500">No bookmarks yet.</p>
          <p className="text-slate-600 text-sm">
            Mark questions for review during flashcard or quiz sessions.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarkedQuestions.map((q) => (
            <BookmarkCard
              key={q.id}
              question={q}
              note={progress[q.id]?.note ?? ''}
              onRemove={() => setStatus(q.id, 'unseen')}
              onSaveNote={(note) => setNote(q.id, note)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function BookmarkCard({
  question,
  note,
  onRemove,
  onSaveNote,
}: {
  question: Question;
  note: string;
  onRemove: () => void;
  onSaveNote: (note: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editNote, setEditNote] = useState(note);
  const [showNoteInput, setShowNoteInput] = useState(false);

  const difficultyColor = {
    easy: 'text-green-400 border-green-400/30 bg-green-400/10',
    medium: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10',
    hard: 'text-red-400 border-red-400/30 bg-red-400/10',
  }[question.difficulty];

  return (
    <div className="bg-navy-800 border border-navy-700 rounded-2xl overflow-hidden hover:border-azure-500/30 transition-all">
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${difficultyColor}`}>
              {question.difficulty}
            </span>
            <span className="text-xs text-slate-500">{question.topic}</span>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => setShowNoteInput((s) => !s)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-azure-400 hover:bg-azure-400/10 transition-colors"
              title="Add note"
            >
              <StickyNote size={15} />
            </button>
            <button
              onClick={onRemove}
              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="Remove bookmark"
            >
              <BookmarkX size={15} />
            </button>
          </div>
        </div>

        <p className="text-white text-sm leading-relaxed">{question.question}</p>

        {/* Note */}
        {(note || showNoteInput) && (
          <div className="mt-3">
            {showNoteInput ? (
              <div className="space-y-2">
                <textarea
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="Add your personal notes..."
                  className="w-full bg-navy-700 border border-navy-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-azure-500 resize-none"
                  rows={3}
                />
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setShowNoteInput(false)}
                    className="text-xs text-slate-500 hover:text-white px-2 py-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onSaveNote(editNote);
                      setShowNoteInput(false);
                    }}
                    className="text-xs bg-azure-500/20 border border-azure-500/30 text-azure-400 px-3 py-1 rounded-lg hover:bg-azure-500/30 transition-all"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            ) : (
              note && (
                <div className="bg-navy-700/50 border border-navy-600 rounded-lg px-3 py-2">
                  <p className="text-xs text-slate-400 leading-relaxed">{note}</p>
                </div>
              )
            )}
          </div>
        )}

        <button
          onClick={() => setExpanded((e) => !e)}
          className="mt-3 flex items-center gap-1 text-xs text-azure-400 hover:text-azure-300 transition-colors"
        >
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {expanded ? 'Hide answer' : 'Show answer & explanation'}
        </button>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-navy-700 px-5 py-4 space-y-4">
          <div>
            <p className="text-xs text-azure-400 mb-1 font-semibold uppercase tracking-wider">Options</p>
            <div className="space-y-2">
              {question.options.map((opt) => {
                const isCorrect = opt[0] === question.correctAnswer;
                return (
                  <div
                    key={opt}
                    className={`px-3 py-2 rounded-lg text-sm border ${
                      isCorrect
                        ? 'bg-green-500/10 border-green-500/30 text-green-300'
                        : 'bg-navy-700/50 border-navy-600 text-slate-400'
                    }`}
                  >
                    {opt}
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Explanation</p>
            <p className="text-slate-300 text-sm leading-relaxed">{question.explanation}</p>
          </div>
          <a
            href={question.microsoftLearnUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-azure-400 hover:text-azure-300 transition-colors"
          >
            <ExternalLink size={12} />
            Microsoft Learn Reference
          </a>
        </div>
      )}
    </div>
  );
}
