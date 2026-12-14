import React, { useState } from 'react';
import { Book } from '../types';
import { getGenreDef } from '../data/curriculum';
import { BookOpen } from 'lucide-react';

interface BookCoverProps {
  book: Book;
  title: string;
  className?: string;
}

export const BookCover: React.FC<BookCoverProps> = ({
  book,
  title,
  className = 'w-24 h-32',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const genreDef = getGenreDef(book.genre);

  if (book.coverUrl && !imgFailed) {
    return (
      <div
        className={`${className} rounded-xl overflow-hidden shrink-0 border border-slate-800 bg-slate-900`}
      >
        <img
          src={book.coverUrl}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${className} rounded-xl overflow-hidden shrink-0 border border-slate-800 bg-gradient-to-br ${genreDef.gradient} p-2.5 flex flex-col justify-between text-white`}
    >
      <BookOpen className="w-4 h-4 text-white/75" />
      <div>
        <div className="font-display text-xs font-semibold line-clamp-2 leading-snug">
          {title}
        </div>
        <div className="text-[10px] text-white/75 truncate mt-0.5">{book.author}</div>
      </div>
    </div>
  );
};
